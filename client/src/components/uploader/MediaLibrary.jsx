import { useState, useEffect, useContext, useCallback } from 'react';
import {
    Box, TextField, Select, MenuItem, FormControl, InputLabel, Grid,
    Card, CardMedia, CardContent, Typography, IconButton, CircularProgress,
    Pagination, Button, Tabs, Tab, styled
} from '@mui/material';

import {
    CloudUploadOutlined, DeleteOutline, CheckCircle, Search
} from '@mui/icons-material';
import { API } from '../../service/api';
import { DataContext } from '../../context/DataProvider';
import { useTranslation } from 'react-i18next';

const Container = styled(Box)`
    display: flex;
    flex-direction: column;
    height: 100%;
    width: 100%;
`;

const DropZone = styled(Box, {
    shouldForwardProp: (prop) => prop !== 'isDragActive'
})(({ theme, isDragActive }) => ({
    width: '100%',
    border: '2px dashed #d1d5db',
    borderRadius: '12px',
    backgroundColor: isDragActive ? '#f3f4f6' : '#f9fafb',
    borderColor: isDragActive ? theme.palette.primary.main : '#d1d5db',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '60px 20px',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    minHeight: '320px',
    '&:hover': {
        borderColor: theme.palette.primary.main,
        backgroundColor: '#f3f4f6'
    }
}));


const ImageCard = styled(Card)(({ selected, theme }) => ({
    position: 'relative',
    border: selected ? `3px solid ${theme.palette.primary.main}` : '1px solid #e5e7eb',
    borderRadius: '10px',
    boxShadow: selected ? '0 0 10px rgba(25, 118, 210, 0.2)' : 'none',
    transition: 'all 0.2s ease',
    overflow: 'hidden',
    height: '100%',
    cursor: 'pointer',
    '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
        '& .action-overlay': {
            opacity: 1
        }
    }
}));

const ActionOverlay = styled(Box)`
    position: absolute;
    top: 8px;
    right: 8px;
    display: flex;
    gap: 4px;
    opacity: 0;
    transition: opacity 0.2s ease;
    z-index: 2;
`;

const SelectIndicator = styled(Box)(({ theme }) => ({
    position: 'absolute',
    top: '8px',
    left: '8px',
    color: theme.palette.primary.main,
    zIndex: 2,
    backgroundColor: 'white',
    borderRadius: '50%',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center'
}));


const MediaLibrary = ({ onSelect, selectedUrl }) => {
    const { account } = useContext(DataContext);
    const { t } = useTranslation();


    const [tabIndex, setTabIndex] = useState(0);
    const [files, setFiles] = useState([]);
    const [loading, setLoading] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [uploadProgress, setUploadProgress] = useState(0);

    // Filter and Sort states
    const [search, setSearch] = useState('');
    const [sort, setSort] = useState('newest');
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [selectedImage, setSelectedImage] = useState(null);

    // Drag-and-drop state
    const [isDragActive, setIsDragActive] = useState(false);

    const fetchFiles = useCallback(async () => {
        setLoading(true);
        const res = await API.getUploadedFiles({ search, sort, page });
        setLoading(false);
        if (res.isSuccess && res.data) {
            setFiles(res.data.data || []);
            setTotalPages(res.data.last_page || 1);
        }
    }, [search, sort, page]);

    useEffect(() => {
        fetchFiles();
    }, [sort, page, fetchFiles]);

    // Handle search query with debounce
    useEffect(() => {
        const delayDebounce = setTimeout(() => {
            setPage(1);
            fetchFiles();
        }, 500);

        return () => clearTimeout(delayDebounce);
    }, [search, fetchFiles]);


    // Track external selection if any
    useEffect(() => {
        if (selectedUrl && files.length > 0) {
            const found = files.find(f => f.url === selectedUrl);
            if (found) setSelectedImage(found);
        }
    }, [selectedUrl, files]);

    const handleTabChange = (event, newValue) => {
        setTabIndex(newValue);
    };

    const handleUpload = async (fileToUpload) => {
        if (!fileToUpload) return;
        setUploading(true);
        setUploadProgress(0);

        const data = new FormData();
        data.append("name", fileToUpload.name);
        data.append("file", fileToUpload);

        const res = await API.uploadFile(data, (percent) => {
            setUploadProgress(percent);
        });

        setUploading(false);
        if (res.isSuccess) {
            setTabIndex(1);
            setSearch('');
            setPage(1);
            await fetchFiles();
            if (res.data) {
                const newImg = { url: res.data };
                setSelectedImage(newImg);
                if (onSelect) {
                    onSelect(newImg.url);
                }
            }
        }
    };

    const handleFileSelect = (e) => {
        const fileToUpload = e.target.files[0];
        handleUpload(fileToUpload);
    };

    const handleDelete = async (e, id) => {
        e.stopPropagation();
        if (window.confirm(t("uploader.confirmDelete", "Are you sure you want to delete this file?"))) {
            const res = await API.deleteFile(id);
            if (res.isSuccess) {
                if (selectedImage && selectedImage._id === id) {
                    setSelectedImage(null);
                }
                fetchFiles();
            }
        }
    };

    const handleCardClick = (file) => {
        setSelectedImage(file);
        if (onSelect) {
            onSelect(file.url);
        }
    };

    const formatBytes = (bytes) => {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    };

    const handleDrag = (e) => {
        e.preventDefault();
        e.stopPropagation();
        if (e.type === "dragenter" || e.type === "dragover") {
            setIsDragActive(true);
        } else if (e.type === "dragleave") {
            setIsDragActive(false);
        }
    };

    const handleDrop = (e) => {
        e.preventDefault();
        e.stopPropagation();
        setIsDragActive(false);
        if (e.dataTransfer.files && e.dataTransfer.files[0]) {
            handleUpload(e.dataTransfer.files[0]);
        }
    };

    return (
        <Container>
            <Tabs value={tabIndex} onChange={handleTabChange} sx={{ borderBottom: 1, borderColor: 'divider', mb: 3, '& .MuiTab-root': { fontWeight: 600 } }}>
                <Tab label={t("uploader.libraryTab", "Media Library")} />
                <Tab label={t("uploader.uploadTab", "Upload New")} />
            </Tabs>

            {/* FIX: TabIndex 1 is "Upload New" */}
            {tabIndex === 1 ? (
                <Box display="flex" flexDirection="column" justifyContent="center" alignItems="center">
                    <input
                        type="file"
                        id="mediaLibraryFileInput"
                        style={{ display: "none" }}
                        onChange={handleFileSelect}
                        accept="image/*"
                    />
                    <label htmlFor="mediaLibraryFileInput" style={{ width: '100%' }}>
                        <DropZone
                            isDragActive={isDragActive}
                            onDragEnter={handleDrag}
                            onDragLeave={handleDrag}
                            onDragOver={handleDrag}
                            onDrop={handleDrop}
                        >
                            {uploading ? (
                                <Box textAlign="center">
                                    <CircularProgress variant="determinate" value={uploadProgress} sx={{ mb: 2 }} />
                                    <Typography variant="h6" fontWeight={600} color="textSecondary">
                                        {t("uploader.uploading", "Uploading...")} {uploadProgress}%
                                    </Typography>
                                </Box>
                            ) : (
                                <>
                                    <CloudUploadOutlined sx={{ fontSize: 64, color: '#9ca3af', mb: 2 }} />
                                    <Typography variant="h6" fontWeight={600} gutterBottom>
                                        {t("uploader.dragPrompt", "Drag & Drop files here")}
                                    </Typography>
                                    <Typography variant="body2" color="textSecondary" sx={{ mb: 2 }}>
                                        {t("uploader.orPrompt", "or click to browse from device")}
                                    </Typography>
                                    <Button variant="contained" component="span">
                                        {t("uploader.browseBtn", "Browse Files")}
                                    </Button>
                                </>
                            )}
                        </DropZone>
                    </label>
                </Box>
            ) : (
                /* TabIndex 0 is "Media Library" (The Grid List) */
                <>
                    {/* Filter Controls */}
                    <Box display="flex" gap={2} mb={3} flexWrap="wrap">
                        <TextField
                            size="small"
                            placeholder={t("uploader.searchPlaceholder", "Search files...")}
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            InputProps={{
                                startAdornment: <Search sx={{ color: 'action.active', mr: 1, fontSize: 20 }} />
                            }}
                            sx={{ flex: 1, minWidth: 200 }}
                        />
                        <FormControl size="small" sx={{ minWidth: 150 }}>
                            <InputLabel id="media-sort-select-label">{t("uploader.sortBy", "Sort By")}</InputLabel>
                            <Select
                                labelId="media-sort-select-label"
                                value={sort}
                                label={t("uploader.sortBy", "Sort By")}
                                onChange={(e) => { setSort(e.target.value); setPage(1); }}
                            >
                                <MenuItem value="newest">{t("uploader.sortNewest", "Newest")}</MenuItem>
                                <MenuItem value="oldest">{t("uploader.sortOldest", "Oldest")}</MenuItem>
                                <MenuItem value="smallest">{t("uploader.sortSmallest", "Smallest")}</MenuItem>
                                <MenuItem value="largest">{t("uploader.sortLargest", "Largest")}</MenuItem>
                            </Select>
                        </FormControl>
                    </Box>

                    {/* Images Grid */}
                    {loading ? (
                        <Box py={10} display="flex" justifyContent="center" alignItems="center">
                            <CircularProgress />
                        </Box>
                    ) : files.length === 0 ? (
                        <Box py={10} display="flex" justifyContent="center" alignItems="center" flexDirection="column">
                            <Typography color="textSecondary" variant="body1">
                                {t("uploader.noFiles", "No images found in library.")}
                            </Typography>
                        </Box>
                    ) : (
                        <Box flex={1}>
                            <Grid container spacing={2}>
                                {files.map((file) => {
                                    const isSelected = selectedImage && (selectedImage._id === file._id || selectedImage.url === file.url);
                                    const isOwner = file.user_id === account.username;
                                    const isAdmin = account.username === 'admin';

                                    return (
                                        <Grid item xs={6} sm={4} md={3} lg={2.4} key={file._id}>
                                            <ImageCard
                                                selected={isSelected}
                                                onClick={() => handleCardClick(file)}
                                            >
                                                {isSelected && (
                                                    <SelectIndicator>
                                                        <CheckCircle color="primary" sx={{ fontSize: 24 }} />
                                                    </SelectIndicator>
                                                )}

                                                <ActionOverlay className="action-overlay">
                                                    {(isOwner || isAdmin) && (
                                                        <IconButton
                                                            size="small"
                                                            onClick={(e) => handleDelete(e, file._id)}
                                                            sx={{ backgroundColor: 'white', color: 'error.main', '&:hover': { backgroundColor: '#fecaca' } }}
                                                        >
                                                            <DeleteOutline fontSize="small" />
                                                        </IconButton>
                                                    )}
                                                </ActionOverlay>

                                                <CardMedia
                                                    component="img"
                                                    height="140"
                                                    image={file.url}
                                                    alt={file.file_original_name}
                                                    sx={{ objectFit: 'cover' }}
                                                />
                                                <CardContent sx={{ p: 1.5, '&:last-child': { pb: 1.5 } }}>
                                                    <Typography variant="body2" noWrap display="block" fontWeight={600} color="textPrimary">
                                                        {file.file_original_name || 'untitled'}
                                                    </Typography>
                                                    <Typography variant="caption" color="textSecondary" display="block">
                                                        {formatBytes(file.file_size)}
                                                    </Typography>
                                                    {isAdmin && (
                                                        <Typography variant="caption" color="primary" display="block" noWrap>
                                                            User: {file.user_id || 'guest'}
                                                        </Typography>
                                                    )}
                                                </CardContent>
                                            </ImageCard>
                                        </Grid>
                                    );
                                })}
                            </Grid>
                        </Box>
                    )}

                    {/* Pagination */}
                    {totalPages > 1 && (
                        <Box display="flex" justifyContent="center" mt={4}>
                            <Pagination
                                count={totalPages}
                                page={page}
                                onChange={(e, value) => setPage(value)}
                                color="primary"
                            />
                        </Box>
                    )}
                </>
            )}
        </Container>
    );
};

export default MediaLibrary;
