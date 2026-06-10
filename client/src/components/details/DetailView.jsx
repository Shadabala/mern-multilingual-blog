import { useState, useEffect, useContext } from 'react';
import { Box, Typography, styled, IconButton, Chip, Avatar, Tooltip } from '@mui/material';
import { DeleteOutline, EditOutlined, VisibilityOutlined, VisibilityOffOutlined } from '@mui/icons-material';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { API } from '../../service/api';
import { DataContext } from '../../context/DataProvider';
import Comments from './comments/Comments';

const PageWrapper = styled(Box)`
    min-height: 100vh;
    background: #f8f9fa;
    padding-bottom: 80px;
`;

const HeroImage = styled('img')({
    width: '100%',
    height: '60vh',
    objectFit: 'cover',
    boxShadow: '0 4px 30px rgba(0,0,0,0.1)'
});

const ContentContainer = styled(Box)(({ theme }) => ({
    maxWidth: '900px',
    margin: '-80px auto 0',
    background: '#fff',
    borderRadius: '24px',
    padding: '48px',
    position: 'relative',
    boxShadow: '0 12px 40px rgba(0,0,0,0.08)',
    [theme.breakpoints.down('md')]: {
        margin: '0',
        borderRadius: '0',
        padding: '24px'
    }
}));

const ActionPanel = styled(Box)`
    position: absolute;
    top: -24px;
    right: 48px;
    background: #fff;
    padding: 8px 16px;
    border-radius: 50px;
    box-shadow: 0 8px 24px rgba(0,0,0,0.12);
    display: flex;
    gap: 8px;
`;

const MetaHeader = styled(Box)`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 32px;
`;

const Title = styled(Typography)`
    font-size: clamp(32px, 4vw, 48px);
    font-weight: 900;
    line-height: 1.2;
    color: #1a1a2e;
    margin-bottom: 24px;
`;

const AuthorSection = styled(Box)`
    display: flex;
    align-items: center;
    gap: 16px;
    padding: 24px 0;
    border-top: 1px solid #eee;
    border-bottom: 1px solid #eee;
    margin-bottom: 40px;
`;

const BlogContent = styled(Typography)`
    font-size: 20px;
    line-height: 1.8;
    color: #333;
    white-space: pre-wrap;
    margin-bottom: 60px;
`;

const DetailView = () => {
    const url = 'https://images.unsplash.com/photo-1543128639-4cb7e6eeef1b?ixid=MnwxMjA3fDB8MHxzZWFyY2h8Mnx8bGFwdG9wJTIwc2V0dXB8ZW58MHx8MHx8&ixlib=rb-1.2.1&w=1000&q=80';
    
    const [post, setPost] = useState({});
    const [categories, setCategories] = useState([]);
    const { account } = useContext(DataContext);
    const navigate = useNavigate();
    const { id } = useParams();
    const { t, i18n } = useTranslation();
    
    useEffect(() => {
        const fetchData = async () => {
            let response = await API.getPostById(id);
            if (response.isSuccess) setPost(response.data);
            
            const catRes = await API.getCategories();
            if (catRes.isSuccess) setCategories(catRes.data);
        };
        fetchData();
    }, [id]);

    const deleteBlog = async () => {  
        if (window.confirm(t("post.confirmDelete", "Are you sure you want to delete this post?"))) {
            await API.deletePost(post._id);
            navigate('/dashboard');
        }
    };

    const togglePublishStatus = async () => {
        const res = await API.togglePublish(post._id);
        if (res.isSuccess) setPost({ ...post, published: res.published });
    };

    if (!post._id) return null; // loading state can go here

    const isAuthor = account.username === post.username;
    const lang = i18n.language;
    const catLabel = categories?.find(c => c.name?.en === post.categories || c.name === post.categories)?.name?.[lang] || categories?.find(c => c.name?.en === post.categories || c.name === post.categories)?.name?.en || post.categories || t("post.general", "General");

    return (
        <PageWrapper>
            <HeroImage src={post.picture || url} alt="post hero" />
            
            <ContentContainer>
                {isAuthor && (
                    <ActionPanel>
                        <Tooltip title={post.published ? t("post.unpublish", "Unpublish to Draft") : t("post.publish", "Publish to Public")}>
                            <IconButton onClick={togglePublishStatus} color={post.published ? "success" : "warning"}>
                                {post.published ? <VisibilityOutlined /> : <VisibilityOffOutlined />}
                            </IconButton>
                        </Tooltip>
                        <Tooltip title={t("post.editTitle", "Edit Post")}>
                            <IconButton onClick={() => navigate(`/update/${post._id}`)} color="primary">
                                <EditOutlined />
                            </IconButton>
                        </Tooltip>
                        <Tooltip title={t("post.deleteTitle", "Delete Post")}>
                            <IconButton onClick={deleteBlog} color="error">
                                <DeleteOutline />
                            </IconButton>
                        </Tooltip>
                    </ActionPanel>
                )}

                <MetaHeader>
                    <Chip 
                        label={catLabel} 
                        sx={{ background: 'rgba(233,69,96,0.1)', color: '#e94560', fontWeight: 700 }} 
                    />
                    {isAuthor && !post.published && (
                        <Chip label={t("post.draft", "Draft")} color="warning" size="small" sx={{ fontWeight: 600 }} />
                    )}
                </MetaHeader>

                <Title>{post.title?.[lang] || post.title?.en || post.title}</Title>

                <AuthorSection>
                    <Avatar sx={{ width: 56, height: 56, background: '#1a1a2e' }}>
                        {post.username?.charAt(0).toUpperCase()}
                    </Avatar>
                    <Box>
                        <Link to={`/?username=${post.username}`} style={{ textDecoration: 'none', color: '#1a1a2e' }}>
                            <Typography fontWeight={700} fontSize={18}>{post.username}</Typography>
                        </Link>
                        <Typography color="#878787" fontSize={14}>
                            {new Date(post.createdDate).toLocaleDateString(undefined, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                        </Typography>
                    </Box>
                </AuthorSection>

                <BlogContent>{post.description?.[lang] || post.description?.en || post.description}</BlogContent>

                {/* Comments: visible to all visitors; writing is gated inside Comments.jsx */}
                {post.published && <Comments post={post} />}
            </ContentContainer>
        </PageWrapper>
    );
};

export default DetailView;