import { useState, useEffect } from 'react';
import { Box, Chip, styled } from '@mui/material';
import { useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { API } from '../../service/api';

const Bar = styled(Box)`
    background: #fff;
    padding: 10px 40px;
    display: flex;
    align-items: center;
    gap: 10px;
    flex-wrap: wrap;
    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
    position: sticky;
    top: 64px;
    z-index: 100;
    border-bottom: 1px solid rgba(0,0,0,0.04);
`;

const CategoryNav = () => {
    const [categories, setCategories] = useState([]);
    const navigate = useNavigate();
    const location = useLocation();
    const [searchParams] = useSearchParams();
    const activeCategory = searchParams.get('category') || 'All';
    const { t, i18n } = useTranslation();
    const lang = i18n.language;

    // ✅ Hooks must always run — BEFORE any early return
    useEffect(() => {
        API.getCategories().then(res => {
            if (res.isSuccess) setCategories(res.data);
        });
    }, []);

    const handleClick = (catValue) => {
        if (catValue === 'All') {
            navigate('/');
        } else {
            navigate(`/?category=${encodeURIComponent(catValue)}`);
        }
    };

    // Hide on login, create, and update pages (AFTER all hooks)
    const hiddenPaths = ['/account', '/create'];
    const isHidden = hiddenPaths.some(p => location.pathname === p)
        || location.pathname.startsWith('/update/');
    if (isHidden) return null;

    return (
        <Bar>
            {[{ _id: 'All' }, ...categories].map(cat => {
                const isAll = cat._id === 'All';
                const catValue = isAll ? 'All' : (cat.name?.en || cat.name);
                const catLabel = isAll ? t("blog.category") : (cat.name?.[lang] || cat.name?.en || cat.name);
                const isActive = activeCategory === catValue && location.pathname === '/';

                return (
                    <Chip
                        key={cat._id}
                        label={catLabel}
                        onClick={() => handleClick(catValue)}
                        sx={{
                            cursor: 'pointer',
                            fontWeight: 600,
                            fontSize: 12,
                            height: 30,
                            background: isActive
                                ? 'linear-gradient(135deg, #e94560, #c0392b)'
                                : 'rgba(0,0,0,0.06)',
                            color: isActive
                                ? '#fff'
                                : '#444',
                            border: 'none',
                            transition: 'all 0.2s',
                            '&:hover': {
                                background: isActive
                                    ? 'linear-gradient(135deg, #c0392b, #e94560)'
                                    : 'rgba(26,26,46,0.12)',
                                color: isActive ? '#fff' : '#1a1a2e',
                            }
                        }}
                    />
                );
            })}
        </Bar>
    );
};

export default CategoryNav;
