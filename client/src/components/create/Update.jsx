import { useState, useEffect } from 'react';
import { styled, Box, Button, InputBase, Typography, Select, MenuItem, FormControl, FormHelperText, Tabs, Tab } from '@mui/material';
import { AddPhotoAlternateOutlined } from '@mui/icons-material';
import { useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { API } from '../../service/api';
import ImageManagerModal from '../uploader/ImageManagerModal';


const Container = styled(Box)`
    margin: 100px auto;
    max-width: 900px;
    padding: 0 20px;
`;

const ImageContainer = styled(Box)`
    width: 100%;
    height: 400px;
    border-radius: 16px;
    overflow: hidden;
    position: relative;
    background: #f0f2f5;
    display: flex;
    align-items: center;
    justify-content: center;
    border: 2px dashed #d1d5db;
    margin-bottom: 30px;
    &:hover .upload-overlay { opacity: 1; }
`;

const StyledImage = styled('img')({ width: '100%', height: '100%', objectFit: 'cover' });

const UploadOverlay = styled(Box)`
    position: absolute;
    inset: 0;
    background: rgba(0,0,0,0.5);
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    color: white;
    opacity: 0;
    transition: opacity 0.3s;
    cursor: pointer;
    backdrop-filter: blur(2px);
`;

const FormRow = styled(Box)`
    display: flex;
    gap: 20px;
    margin-bottom: 24px;
    @media (max-width: 600px) { flex-direction: column; }
`;

const InputTextField = styled(InputBase)`
    flex: 1;
    font-size: 32px;
    font-weight: 800;
    width: 100%;
    color: #1a1a2e;
`;

const ContentArea = styled('textarea')`
    width: 100%;
    min-height: 400px;
    border: none;
    font-size: 18px;
    line-height: 1.8;
    color: #333;
    resize: vertical;
    font-family: inherit;
    &:focus { outline: none; }
`;

const ActionRow = styled(Box)`
    display: flex;
    justify-content: flex-end;
    gap: 16px;
    margin-top: 40px;
    padding-top: 24px;
    border-top: 1px solid #eee;
`;

const Update = () => {
    const navigate = useNavigate();
    const { id } = useParams();
    const { t, i18n } = useTranslation();
    const lang = i18n.language;

    const [post, setPost] = useState({ title: { en: '', ar: '', hi: '' }, description: { en: '', ar: '', hi: '' }, picture: '', categories: '', published: false });
    const [openMediaModal, setOpenMediaModal] = useState(false);
    const [categories, setCategories] = useState([]);
    const [errors, setErrors] = useState({});
    const [formLang, setFormLang] = useState('en');

    useEffect(() => {
        const fetchData = async () => {
            const [postRes, catRes] = await Promise.all([API.getPostById(id), API.getCategories()]);
            if (postRes.isSuccess) {
                let data = postRes.data;
                if (typeof data.title === 'string') data.title = { en: data.title, ar: '', hi: '' };
                if (typeof data.description === 'string') data.description = { en: data.description, ar: '', hi: '' };
                setPost(data);
            }
            if (catRes.isSuccess) setCategories(catRes.data);
        };
        fetchData();
    }, [id]);

    const validate = () => {
        let tempErrors = {};
        if (!post.title.en?.trim()) tempErrors.title = t("post.create.titleIsRequired", "English Title is required");
        if (!post.categories) tempErrors.categories = t("post.create.categoryRequired", "Please select a category");
        if (!post.description.en?.trim()) tempErrors.description = t("post.create.contentRequired", "English Content cannot be empty");
        setErrors(tempErrors);
        return Object.keys(tempErrors).length === 0;
    };

    const handleUpdate = async (publishStatus) => {
        if (!validate()) return;
        const postData = { ...post, published: publishStatus };
        const res = await API.updatePost(postData);
        if (res.isSuccess) {
            navigate('/dashboard');
        } else {
            setErrors(prev => ({ ...prev, server: res.msg || 'An error occurred' }));
        }
    };

    return (
        <Container>
            <ImageContainer onClick={() => setOpenMediaModal(true)} sx={{ cursor: 'pointer' }}>
                {post.picture ? (
                    <>
                        <StyledImage src={post.picture} alt="post banner" />
                        <UploadOverlay className="upload-overlay">
                            <AddPhotoAlternateOutlined sx={{ fontSize: 48, mb: 1 }} />
                            <Typography fontWeight={600}>{t("post.changeCover", "Change Cover Image")}</Typography>
                        </UploadOverlay>
                    </>
                ) : (
                    <Box textAlign="center" color="#888">
                        <AddPhotoAlternateOutlined sx={{ fontSize: 64, color: '#ccc', mb: 2 }} />
                        <Typography variant="h6" fontWeight={600} color="#666">{t("post.addCover", "Add a Cover Image")}</Typography>
                    </Box>
                )}
            </ImageContainer>

            <ImageManagerModal
                open={openMediaModal}
                onClose={() => setOpenMediaModal(false)}
                onSelect={(imageUrl) => setPost(prev => ({ ...prev, picture: imageUrl }))}
            />


            <Tabs value={formLang} onChange={(e, val) => setFormLang(val)} sx={{ mb: 2, '& .MuiTab-root': { fontWeight: 600 } }}>
                <Tab label="English" value="en" />
                <Tab label="العربية" value="ar" />
                <Tab label="हिन्दी" value="hi" />
            </Tabs>

            <FormRow>
                <Box flex={1}>
                    <InputTextField
                        placeholder={t("post.titlePlaceholder", "Blog Title...")}
                        value={post.title?.[formLang] || ''}
                        onChange={e => { setPost({ ...post, title: { ...post.title, [formLang]: e.target.value } }); setErrors({ ...errors, title: '' }) }}
                    />
                    {errors.title && formLang === 'en' && <Typography color="error" variant="caption">{errors.title}</Typography>}
                </Box>

                <FormControl sx={{ minWidth: 200 }} error={Boolean(errors.categories)}>
                    <Select
                        value={post.categories}
                        displayEmpty
                        onChange={e => { setPost({ ...post, categories: e.target.value }); setErrors({ ...errors, categories: '' }) }}
                        sx={{ borderRadius: 2 }}
                    >
                        <MenuItem value="" disabled>{t("post.selectCategory", "Select Category")}</MenuItem>
                        {categories.map(cat => {
                            const catValue = cat.name?.en || cat.name;
                            const catLabel = cat.name?.[lang] || cat.name?.en || cat.name;
                            return <MenuItem key={cat._id} value={catValue}>{catLabel}</MenuItem>;
                        })}
                    </Select>
                    {errors.categories && <FormHelperText>{errors.categories}</FormHelperText>}
                </FormControl>
            </FormRow>

            <Box>
                <ContentArea
                    placeholder={t("post.storyPlaceholder", "Tell your story...")}
                    value={post.description?.[formLang] || ''}
                    onChange={e => { setPost({ ...post, description: { ...post.description, [formLang]: e.target.value } }); setErrors({ ...errors, description: '' }) }}
                />
                {errors.description && formLang === 'en' && <Typography color="error" variant="caption">{errors.description}</Typography>}
            </Box>

            {errors.server && (
                <Typography color="error" variant="body2" sx={{ mt: 2, textAlign: 'right' }}>
                    {errors.server}
                </Typography>
            )}

            <ActionRow>
                <Button variant="outlined" color="inherit" onClick={() => navigate(-1)} sx={{ borderRadius: 2 }}>{t("post.cancel", "Cancel")}</Button>
                {post.published ? (
                    <>
                        <Button variant="outlined" color="warning" onClick={() => handleUpdate(false)} sx={{ borderRadius: 2, fontWeight: 600 }}>{t("post.unpublish", "Unpublish to Draft")}</Button>
                        <Button variant="contained" color="primary" onClick={() => handleUpdate(true)} sx={{ borderRadius: 2, fontWeight: 600, boxShadow: 'none' }}>{t("post.saveChanges", "Save Changes")}</Button>
                    </>
                ) : (
                    <>
                        <Button variant="outlined" color="primary" onClick={() => handleUpdate(false)} sx={{ borderRadius: 2, fontWeight: 600 }}>{t("post.updateDraft", "Update Draft")}</Button>
                        <Button variant="contained" color="success" onClick={() => handleUpdate(true)} sx={{ borderRadius: 2, fontWeight: 600, boxShadow: 'none' }}>{t("post.publishNow", "Publish Now")}</Button>
                    </>
                )}
            </ActionRow>
        </Container>
    );
};

export default Update;