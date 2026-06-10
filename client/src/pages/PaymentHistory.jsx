import { useEffect, useState } from "react";
import {
    Box,
    Typography,
    styled,
    Table,
    TableBody,
    TableCell,
    TableContainer,
    TableHead,
    TableRow,
    Paper,
    Chip,
    CircularProgress,
    IconButton,
    Tooltip,
    Alert,
} from "@mui/material";
import {
    CheckCircle,
    Cancel,
    HourglassEmpty,
    ContentCopy,
    Launch,
    PaymentOutlined,
} from "@mui/icons-material";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { API } from "../service/api";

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
    margin-bottom: 40px;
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

const StyledTableContainer = styled(TableContainer)`
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
    background: #fff;
    overflow: hidden;
`;

const StyledTableHead = styled(TableHead)`
    background-color: #1a1a2e;
    & th {
        color: #fff;
        font-weight: 700;
        font-size: 14px;
    }
`;

const StyledTableRow = styled(TableRow)`
    &:hover {
        background-color: rgba(26, 26, 46, 0.02);
    }
    & td {
        padding: 18px 24px;
        font-size: 14px;
        color: #333;
    }
`;

const StatusChip = styled(Chip)(({ status }) => {
    let bg = "rgba(239, 68, 68, 0.1)";
    let color = "#ef4444";
    if (status === "success") {
        bg = "rgba(16, 185, 129, 0.1)";
        color = "#10b981";
    } else if (status === "pending") {
        bg = "rgba(245, 158, 11, 0.1)";
        color = "#f59e0b";
    }
    return {
        backgroundColor: bg,
        color: color,
        fontWeight: 700,
        borderRadius: "8px",
        padding: "4px 8px",
        fontSize: "12px",
    };
});

const EmptyState = styled(Box)`
    text-align: center;
    padding: 80px 40px;
    background: #fff;
    border-radius: 16px;
    box-shadow: 0 4px 20px rgba(0, 0, 0, 0.04);
`;

const PostLink = styled("span")`
    font-weight: 600;
    color: #0f3460;
    cursor: pointer;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    &:hover {
        text-decoration: underline;
        color: #e94560;
    }
`;

const CopyText = styled("code")`
    font-family: monospace;
    font-size: 12px;
    background: #f1f3f5;
    padding: 2px 6px;
    border-radius: 4px;
    color: #495057;
`;

const PaymentHistory = () => {
    const [payments, setPayments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [alertMsg, setAlertMsg] = useState("");
    const navigate = useNavigate();
    const { t } = useTranslation();

    useEffect(() => {
        const fetchPaymentHistory = async () => {
            try {
                setLoading(true);
                const response = await API.getAllPayments();
                if (response.isSuccess) {
                    setPayments(response.data);
                } else {
                    setAlertMsg(response.msg || "Failed to load payment history.");
                }
            } catch (err) {
                console.error("Fetch payments error:", err);
                setAlertMsg("An unexpected error occurred while fetching data.");
            } finally {
                setLoading(false);
            }
        };

        fetchPaymentHistory();
    }, []);

    const handleCopy = (text) => {
        navigator.clipboard.writeText(text);
    };

    return (
        <PageContainer>
            <HeaderBox>
                <Box>
                    <Title>
                        <PaymentOutlined sx={{ fontSize: 32, color: "#e94560" }} />
                        {t("payments.title", "Payment History")}
                    </Title>
                    <Subtitle>
                        {t("payments.subtitle", "Track all payments made to upgrade your blogs to Premium.")}
                    </Subtitle>
                </Box>
            </HeaderBox>

            {alertMsg && (
                <Alert severity="error" sx={{ mb: 3, borderRadius: "12px" }}>
                    {alertMsg}
                </Alert>
            )}

            {loading ? (
                <Box display="flex" justifyContent="center" py={10}>
                    <CircularProgress size={50} sx={{ color: "#1a1a2e" }} />
                </Box>
            ) : payments.length > 0 ? (
                <StyledTableContainer component={Paper}>
                    <Table>
                        <StyledTableHead>
                            <TableRow>
                                <TableCell>{t("payments.post", "Post Title")}</TableCell>
                                <TableCell>{t("payments.amount", "Amount")}</TableCell>
                                <TableCell>{t("payments.date", "Date")}</TableCell>
                                <TableCell>{t("payments.status", "Status")}</TableCell>
                                <TableCell>{t("payments.reference", "Reference ID")}</TableCell>
                            </TableRow>
                        </StyledTableHead>
                        <TableBody>
                            {payments.map((payment) => {
                                const postTitle = payment.postId?.title?.en || payment.postId?.title || t("payments.deletedPost", "Deleted Post");
                                const isPostDeleted = !payment.postId;
                                
                                return (
                                    <StyledTableRow key={payment._id}>
                                        <TableCell>
                                            {isPostDeleted ? (
                                                <Typography color="textSecondary" variant="body2" sx={{ fontStyle: "italic" }}>
                                                    {postTitle}
                                                </Typography>
                                            ) : (
                                                <PostLink onClick={() => navigate(`/details/${payment.postId._id}`)}>
                                                    {postTitle} <Launch sx={{ fontSize: 14 }} />
                                                </PostLink>
                                            )}
                                        </TableCell>
                                        <TableCell sx={{ fontWeight: 700 }}>
                                            ${payment.amount?.toFixed(2)} {payment.currency?.toUpperCase()}
                                        </TableCell>
                                        <TableCell>
                                            {new Date(payment.createdAt).toLocaleDateString(undefined, {
                                                year: "numeric",
                                                month: "long",
                                                day: "numeric",
                                                hour: "2-digit",
                                                minute: "2-digit",
                                            })}
                                        </TableCell>
                                        <TableCell>
                                            <StatusChip
                                                status={payment.status}
                                                label={t(`payments.status.${payment.status}`, payment.status?.toUpperCase())}
                                                icon={
                                                    payment.status === "success" ? (
                                                        <CheckCircle sx={{ fontSize: "16px !important", color: "inherit" }} />
                                                    ) : payment.status === "pending" ? (
                                                        <HourglassEmpty sx={{ fontSize: "16px !important", color: "inherit" }} />
                                                    ) : (
                                                        <Cancel sx={{ fontSize: "16px !important", color: "inherit" }} />
                                                    )
                                                }
                                            />
                                        </TableCell>
                                        <TableCell>
                                            <Box display="flex" alignItems="center" gap={1}>
                                                <CopyText>
                                                    {payment.stripePaymentIntentId || payment.stripeSessionId || "N/A"}
                                                </CopyText>
                                                {(payment.stripePaymentIntentId || payment.stripeSessionId) && (
                                                    <Tooltip title={t("payments.copy", "Copy ID")}>
                                                        <IconButton
                                                            size="small"
                                                            onClick={() => handleCopy(payment.stripePaymentIntentId || payment.stripeSessionId)}
                                                            sx={{ color: "#888" }}
                                                        >
                                                            <ContentCopy sx={{ fontSize: 14 }} />
                                                        </IconButton>
                                                    </Tooltip>
                                                )}
                                            </Box>
                                        </TableCell>
                                    </StyledTableRow>
                                );
                            })}
                        </TableBody>
                    </Table>
                </StyledTableContainer>
            ) : (
                <EmptyState>
                    <Typography fontSize={48}>💳</Typography>
                    <Typography fontSize={20} fontWeight={600} mt={2} color="#1a1a2e">
                        {t("payments.empty.title", "No transaction records found")}
                    </Typography>
                    <Typography color="#878787" mt={1}>
                        {t("payments.empty.subtitle", "When you upgrade any of your blog posts to Premium, payments will show up here.")}
                    </Typography>
                </EmptyState>
            )}
        </PageContainer>
    );
};

export default PaymentHistory;
