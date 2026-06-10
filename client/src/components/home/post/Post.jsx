import {
    Card,
    CardContent,
    CardMedia,
    Typography,
    Chip,
    Box,
    styled,
    IconButton,
} from "@mui/material";
import {
    ArrowForwardIos,
    PersonOutlined,
    AccessTimeOutlined,
    Circle,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { API } from "../../../service/api";

const StyledCard = styled(Card)`
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.06);
    display: flex;
    flex-direction: column;
    height: 100%;
    cursor: pointer;
    transition: all 0.3s cubic-bezier(0.25, 0.8, 0.25, 1);
    background: #fff;
    border: 1px solid rgba(0, 0, 0, 0.04);
  
    &:hover {
      transform: translateY(-8px);
      box-shadow: 0 12px 30px rgba(0, 0, 0, 0.1);
  
      & .card-image {
        transform: scale(1.05);
      }
    }
  `;

const ImageContainer = styled(Box)`
    height: 180px;
    overflow: hidden;
    position: relative;
  `;

const StyledImage = styled(CardMedia)`
    height: 100%;
    width: 100%;
    transition: transform 0.6s ease;
    background-size: cover;
    background-position: center;
  `;

const CategoryChip = styled(Chip)`
    position: absolute;
    top: 16px;
    right: 16px;
    background: rgba(255, 255, 255, 0.9);
    backdrop-filter: blur(4px);
    font-weight: 700;
    font-size: 12px;
    color: #e94560;
    box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
  `;

const BadgeStack = styled(Box)`
    position: absolute;
    top: 16px;
    left: 16px;
    display: flex;
    flex-direction: column;
    gap: 8px;
  `;

const StatusBadge = styled(Box)`
    background: rgba(0, 0, 0, 0.6);
    backdrop-filter: blur(4px);
    color: #fff;
    padding: 4px 8px;
    border-radius: 6px;
    font-size: 11px;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 4px;
  `;

const Content = styled(CardContent)`
    flex-grow: 1;
    display: flex;
    flex-direction: column;
    padding: 24px;
    padding-bottom: 16px !important;
  `;

const Title = styled(Typography)`
    font-size: 18px;
    font-weight: 800;
    line-height: 1.4;
    color: #1a1a2e;
    margin-bottom: 12px;
    display: -webkit-box;
    -webkit-line-clamp: 2;
    -webkit-box-orient: vertical;
    overflow: hidden;
  `;

const Description = styled(Typography)`
    color: #666;
    font-size: 14px;
    line-height: 1.6;
    display: -webkit-box;
    -webkit-line-clamp: 3;
    -webkit-box-orient: vertical;
    overflow: hidden;
    margin-bottom: auto;
  `;

const MetaData = styled(Box)`
    display: flex;
    align-items: center;
    gap: 16px;
    margin-top: 20px;
    padding-top: 16px;
    border-top: 1px solid rgba(0, 0, 0, 0.06);
    color: #888;
    font-size: 12px;
    font-weight: 500;
  `;

const MetaItem = styled(Box)`
    display: flex;
    align-items: center;
    gap: 4px;
  `;

const ActionBar = styled(Box)`
    display: flex;
    gap: 8px;
    padding: 12px 20px;
    border-top: 1px solid rgba(0, 0, 0, 0.06);
    background: #fafafa;
    border-radius: 0 0 16px 16px;
  `;

const ActionBtn = styled("button")`
    flex: 1;
    padding: 8px 12px;
    border-radius: 8px;
    font-size: 13px;
    font-weight: 600;
    cursor: pointer;
    transition: all 0.2s;
  `;

const EditBtn = styled(ActionBtn)`
    border: none;
    background: linear-gradient(135deg, #1a1a2e, #0f3460);
    color: #fff;
  
    &:hover {
      opacity: 0.85;
      transform: translateY(-1px);
    }
  `;

const PaymentBtn = styled(ActionBtn)`
    border: none;
    background: linear-gradient(135deg, #97e6b0ff, #15ec44ff);
    color: #fff;
  
    &:hover {
      opacity: 0.85;
      transform: translateY(-1px);
    }
  `;

const DeleteBtn = styled(ActionBtn)`
    background: #fff;
    color: #e94560;
    border: 1.5px solid #e94560;
  
    &:hover {
      background: #fff0f3;
      transform: translateY(-1px);
    }
  `;

const getLocalizedValue = (value, lang) => {
    if (!value) return "";
    if (typeof value === "object") return value[lang] || value.en || "";
    return value;
};

const Post = ({ post, isDashboard = false, onDelete, categories = [] }) => {
    const navigate = useNavigate();
    const { t, i18n } = useTranslation();
    const lang = i18n.language;

    const imageUrl =
        post.picture ||
        "https://images.unsplash.com/photo-1498050108023-c5249f4df085?auto=format&fit=crop&w=752&q=80";

    const title = getLocalizedValue(post.title, lang);
    const description = getLocalizedValue(post.description, lang);

    const matchedCategory = categories.find(
        (category) =>
            category.name?.en === post.categories || category.name === post.categories
    );

    const categoryLabel =
        getLocalizedValue(matchedCategory?.name, lang) ||
        post.categories ||
        t("post.general", "General");

    const handleEdit = (e) => {
        e.stopPropagation();
        navigate(`/update/${post._id}`);
    };

    const handlePayment = async (e) => {
        e.stopPropagation();

        try {
            const response = await API.createCheckoutSession({
                postId: post._id,
            });

            if (response.isSuccess && response.data?.url) {
                window.location.href = response.data.url;
            } else {
                alert(response.msg || "Failed to initiate payment session. Please try again.");
            }
        } catch (error) {
            console.error("Payment error:", error);
        }
    };

    const handleDelete = (e) => {
        e.stopPropagation();

        if (window.confirm(`Delete "${title}"? This cannot be undone.`)) {
            onDelete?.(post._id);
        }
    };

    return (
        <StyledCard onClick={() => navigate(`/details/${post._id}`)}>
            <ImageContainer>
                <StyledImage
                    className="card-image"
                    image={imageUrl}
                    title={title}
                />

                <CategoryChip label={categoryLabel} size="small" />

                <BadgeStack>
                    <StatusBadge>
                        <Circle
                            sx={{
                                fontSize: 8,
                                color: post.premium ? "#4caf50" : "#ff9800",
                            }}
                        />
                        {post.premium
                            ? t("post.premium", "Premium")
                            : t("post.not-premium", "Not Premium")}
                    </StatusBadge>

                    {isDashboard && (
                        <StatusBadge>
                            <Circle
                                sx={{
                                    fontSize: 8,
                                    color: post.published ? "#4caf50" : "#ff9800",
                                }}
                            />
                            {post.published
                                ? t("post.published", "Published")
                                : t("post.draft", "Draft")}
                        </StatusBadge>
                    )}
                </BadgeStack>
            </ImageContainer>

            <Content>
                <Title>{title}</Title>
                <Description>{description}</Description>

                <MetaData>
                    <MetaItem>
                        <PersonOutlined sx={{ fontSize: 16 }} />
                        {post.username}
                    </MetaItem>

                    <MetaItem>
                        <AccessTimeOutlined sx={{ fontSize: 16 }} />
                        {post.createdDate
                            ? new Date(post.createdDate).toLocaleDateString(undefined, {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                            })
                            : ""}
                    </MetaItem>

                    {!isDashboard && (
                        <IconButton size="small" sx={{ ml: "auto", color: "#e94560" }}>
                            <ArrowForwardIos sx={{ fontSize: 12 }} />
                        </IconButton>
                    )}
                </MetaData>
            </Content>

            {isDashboard && (
                <ActionBar onClick={(e) => e.stopPropagation()}>
                    <EditBtn onClick={handleEdit}>✏️ {t("post.edit", "Edit")}</EditBtn>

                    {!post.premium && (
                        <PaymentBtn onClick={handlePayment}>
                            {t("post.payment", "Payment")}
                        </PaymentBtn>
                    )}

                    <DeleteBtn onClick={handleDelete}>
                        🗑 {t("post.delete", "Delete")}
                    </DeleteBtn>
                </ActionBar>
            )}
        </StyledCard>
    );
};

export default Post;