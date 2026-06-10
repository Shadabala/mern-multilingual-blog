import { useState } from 'react';
import { Dialog, DialogTitle, DialogContent, DialogActions, Button, Typography, styled } from '@mui/material';
import MediaLibrary from './MediaLibrary';
import { useTranslation } from 'react-i18next';

const ModalContent = styled(DialogContent)`
    min-height: 480px;
    display: flex;
    flex-direction: column;
    padding: 24px;
`;

const ImageManagerModal = ({ open, onClose, onSelect, selectedUrl }) => {
    const { t } = useTranslation();
    const [selectedImage, setSelectedImage] = useState(selectedUrl || null);

    const handleConfirmSelection = () => {
        if (selectedImage) {
            onSelect(selectedImage);
            onClose();
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
            <DialogTitle sx={{ borderBottom: '1px solid #eee', pb: 1 }}>
                <Typography variant="h6" fontWeight={700}>
                    {t("uploader.title", "Image Library")}
                </Typography>
            </DialogTitle>

            <ModalContent>
                <MediaLibrary
                    onSelect={(url) => setSelectedImage(url)}
                    selectedUrl={selectedImage || selectedUrl}
                />
            </ModalContent>

            <DialogActions sx={{ p: 2, borderTop: '1px solid #eee' }}>
                <Button onClick={onClose} variant="outlined" color="inherit">
                    {t("uploader.cancel", "Cancel")}
                </Button>
                <Button
                    onClick={handleConfirmSelection}
                    variant="contained"
                    disabled={!selectedImage}
                    color="primary"
                >
                    {t("uploader.selectImage", "Select Image")}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ImageManagerModal;
