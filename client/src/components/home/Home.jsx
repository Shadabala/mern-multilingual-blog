import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, Typography, Skeleton, styled, TextField, InputAdornment } from '@mui/material';
import { SearchOutlined } from '@mui/icons-material';
import { useSearchParams } from 'react-router-dom';
import { API } from '../../service/api';
import Post from './post/Post';

const PageWrapper = styled(Box)`
    min-height: 100vh;
    background: #f8f9fa;
`;

const HeroSection = styled(Box)`
    background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
    padding: 80px 40px 60px;
    text-align: center;
    color: #fff;
`;

const HeroTitle = styled(Typography)`
    font-size: clamp(32px, 5vw, 64px);
    font-weight: 900;
    background: linear-gradient(90deg, #fff 0%, #e94560 100%);
    -webkit-background-clip: text;
    -webkit-text-fill-color: transparent;
    background-clip: text;
    margin-bottom: 16px;
`;

const HeroSub = styled(Typography)`
    color: rgba(255,255,255,0.7);
    font-size: 18px;
    max-width: 500px;
    margin: 0 auto 32px;
`;

const SearchBox = styled(TextField)`
    background: rgba(255,255,255,0.1);
    border-radius: 50px;
    max-width: 480px;
    width: 100%;
    & .MuiOutlinedInput-root {
        border-radius: 50px;
        color: #fff;
        & fieldset { border-color: rgba(255,255,255,0.3); }
        &:hover fieldset { border-color: rgba(255,255,255,0.6); }
        &.Mui-focused fieldset { border-color: #e94560; }
    }
    & input::placeholder { color: rgba(255,255,255,0.5); }
`;



const PostsGrid = styled(Box)`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
    gap: 28px;
    padding: 40px;
    max-width: 1400px;
    margin: 0 auto;
`;

const EmptyState = styled(Box)`
    text-align: center;
    padding: 80px 40px;
    color: #878787;
`;

const Home = () => {
    const [posts, setPosts] = useState([]);
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');

    const [searchParams] = useSearchParams();
    const category = searchParams.get('category') || 'All';

    useEffect(() => {
        const fetchCategories = async () => {
            const res = await API.getCategories();
            if (res.isSuccess) setCategories(res.data);
        };
        fetchCategories();
    }, []);

    useEffect(() => {
        const fetchPosts = async () => {
            setLoading(true);
            const res = await API.getAllPosts({ category: category === 'All' ? '' : category });
            if (res.isSuccess) setPosts(res.data);
            setLoading(false);
        };
        fetchPosts();
    }, [category]);



    const filtered = posts.filter(p => {
        const pTitle = typeof p.title === 'string' ? p.title : `${p.title?.en || ''} ${p.title?.ar || ''} ${p.title?.hi || ''}`;
        const pDesc = typeof p.description === 'string' ? p.description : `${p.description?.en || ''} ${p.description?.ar || ''} ${p.description?.hi || ''}`;
        return pTitle.toLowerCase().includes(search.toLowerCase()) ||
               pDesc.toLowerCase().includes(search.toLowerCase()) ||
               p.username?.toLowerCase().includes(search.toLowerCase());
    });

    const { t } = useTranslation();

    return (
        <PageWrapper>
            {/* Hero */}
            <HeroSection>
                <HeroTitle>{t("home.welcome")}</HeroTitle>
                <HeroSub>{t("home.subtitle")}</HeroSub>
                <SearchBox
                    placeholder={t("home.search")}
                    variant="outlined"
                    size="small"
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    InputProps={{
                        startAdornment: (
                            <InputAdornment position="start">
                                <SearchOutlined sx={{ color: 'rgba(255,255,255,0.5)' }} />
                            </InputAdornment>
                        )
                    }}
                />
            </HeroSection>



            {/* Posts Grid */}
            {loading ? (
                <PostsGrid>
                    {[...Array(6)].map((_, i) => (
                        <Skeleton key={i} variant="rounded" height={340} sx={{ borderRadius: 3 }} />
                    ))}
                </PostsGrid>
            ) : filtered.length > 0 ? (
                <PostsGrid>
                    {filtered.map(post => <Post key={post._id} post={post} categories={categories} />)}
                </PostsGrid>
            ) : (
                <EmptyState>
                    <Typography fontSize={48}>📭</Typography>
                    <Typography fontSize={20} fontWeight={600} mt={2}>{t("home.noPosts", "No posts found")}</Typography>
                    <Typography color="#aaa" mt={1}>
                        {search ? t("home.tryDifferentSearch", "Try a different search term") : t("home.noPublishedPosts", "No published posts in this category yet")}
                    </Typography>
                </EmptyState>
            )}
        </PageWrapper>
    );
};

export default Home;