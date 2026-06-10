import { Box, Typography, styled } from "@mui/material";
import { PermMediaOutlined } from "@mui/icons-material";
import { useTranslation } from "react-i18next";
import MediaLibrary from "../components/uploader/MediaLibrary";

const PageContainer = styled(Box)`
    padding: 100px 40px 40px;
    max-width: 1200px;
    margin: 0 auto;
    min-height: 100vh;
    background: #f8f9fa;
`;

const HeaderBox = styled(Box)`
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: 30px;
    background: #fff;
    padding: 24px 32px;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
`;

const Title = styled(Typography)`
    font-size: 28px;
    font-weight: 800;
    color: #1a1a2e;
    display: flex;
    align-items: center;
    gap: 12px;
`;

const Subtitle = styled(Typography)`
    color: #666;
    margin-top: 4px;
    font-size: 14px;
`;

const LibraryContainer = styled(Box)`
    background: #fff;
    padding: 32px;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
`;

const MediaManager = () => {
    const { t } = useTranslation();

    return (
        <PageContainer>
            <HeaderBox>
                <Box>
                    <Title>
                        <PermMediaOutlined sx={{ fontSize: 32, color: "#1976d2" }} />
                        {t("mediaManager.title", "Media Manager")}
                    </Title>
                    <Subtitle>
                        {t("mediaManager.subtitle", "Upload, search, sort, and manage all your images in one place.")}
                    </Subtitle>
                </Box>
            </HeaderBox>

            <LibraryContainer>
                <MediaLibrary />
            </LibraryContainer>
        </PageContainer>
    );
};

export default MediaManager;
