import { useState, useEffect, useContext } from 'react';
import { Box, Typography, styled, Button, Skeleton } from '@mui/material';
import { AddCircleOutline } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { API } from '../service/api';
import { DataContext } from '../context/DataProvider';
import Post from './home/post/Post';
import { useTranslation } from 'react-i18next';

const Container = styled(Box)`
    padding: 100px 40px 40px;
    max-width: 1400px;
    margin: 0 auto;
    min-height: 100vh;
    background: #f8f9fa;
`;

const HeaderBox = styled(Box)`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 40px;
    background: #fff;
    padding: 24px 32px;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.04);
`;

const Title = styled(Typography)`
    font-size: 28px;
    font-weight: 800;
    color: #1a1a2e;
`;

const Subtitle = styled(Typography)`
    color: #666;
    margin-top: 4px;
`;

const CreateBtn = styled(Button)`
    background: linear-gradient(135deg, #1a1a2e, #0f3460);
    color: #fff;
    border-radius: 8px;
    padding: 10px 24px;
    text-transform: none;
    font-weight: 600;
    &:hover {
        background: linear-gradient(135deg, #0f3460, #1a1a2e);
    }
`;

const PostsGrid = styled(Box)`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 28px;
`;

const EmptyState = styled(Box)`
    text-align: center;
    padding: 80px 40px;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0,0,0,0.04);
`;

/**
 * Decode the username from the JWT stored in sessionStorage.
 * This is a simple base64 decode — no verification needed here (server verifies).
 */
const getUsernameFromToken = () => {
    try {
        const raw = sessionStorage.getItem('accessToken');
        if (!raw) return '';
        const token = raw.startsWith('Bearer ') ? raw.slice(7) : raw;
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.username || '';
    } catch {
        return '';
    }
};

const Dashboard = () => {
    const [posts, setPosts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const { account } = useContext(DataContext);
    const navigate = useNavigate();
    const { t } = useTranslation();

    // Use context username; fall back to JWT decode if context hasn't hydrated yet
    const username = account.username || getUsernameFromToken();

    useEffect(() => {
        const fetchCategories = async () => {
            const res = await API.getCategories();
            if (res.isSuccess) setCategories(res.data);
        };
        fetchCategories();

        if (!username) return;
        const fetchUserPosts = async () => {
            setLoading(true);
            const res = await API.getAllPosts({ username });
            if (res.isSuccess) setPosts(res.data);
            else setPosts([]);
            setLoading(false);
        };
        fetchUserPosts();
    }, [username]);

    const handleDelete = async (postId) => {
        const res = await API.deletePost(postId);
        if (res.isSuccess) {
            // Remove from local state immediately — no reload needed
            setPosts(prev => prev.filter(p => p._id !== postId));
        } else {
            alert(res.msg || 'Failed to delete post. Please try again.');
        }
    };

    return (
        <Container>
            <HeaderBox>
                <Box>
                    <Title>{t("dashboard.title", "My Dashboard")}</Title>
                    <Subtitle>{t("dashboard.subtitle", "Manage your blog posts here. Drafts are only visible to you.")}</Subtitle>
                </Box>
                <CreateBtn startIcon={<AddCircleOutline />} onClick={() => navigate('/create')}>
                    {t("dashboard.create", "Create New Blog")}
                </CreateBtn>
            </HeaderBox>

            {loading ? (
                <PostsGrid>
                    {[...Array(3)].map((_, i) => (
                        <Skeleton key={i} variant="rounded" height={340} sx={{ borderRadius: 4 }} />
                    ))}
                </PostsGrid>
            ) : posts.length > 0 ? (
                <PostsGrid>
                    {posts.map(post => <Post key={post._id} post={post} isDashboard={true} onDelete={handleDelete} categories={categories} />)}
                </PostsGrid>
            ) : (
                <EmptyState>
                    <Typography fontSize={48}>📝</Typography>
                    <Typography fontSize={20} fontWeight={600} mt={2} color="#1a1a2e">
                        {t("dashboard.empty.title", "You haven't written any blogs yet")}
                    </Typography>
                    <Typography color="#878787" mt={1} mb={3}>
                        {t("dashboard.empty.subtitle", "Share your ideas with the world today.")}
                    </Typography>
                    <CreateBtn onClick={() => navigate('/create')}>
                        {t("dashboard.empty.btn", "Start Writing")}
                    </CreateBtn>
                </EmptyState>
            )}
        </Container>
    );
};

export default Dashboard;
