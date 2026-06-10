import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Typography, Box, styled } from '@mui/material';
import { ErrorOutline } from '@mui/icons-material';
import { API } from '../service/api';

const Container = styled(Box)`
    display: flex;
    justify-content: center;
    align-items: center;
    min-height: 70vh;
    padding: 40px 20px;
    text-align: center;
    background: #f8f9fa;
`;

const ContentBox = styled(Box)`
    max-width: 500px;
    width: 100%;
    padding: 48px 40px;
    border-radius: 24px;
    box-shadow: 0 10px 30px rgba(0,0,0,0.05);
    background: white;
`;

const IconBox = styled(Box)`
    width: 80px;
    height: 80px;
    margin: 0 auto 24px;
    background: linear-gradient(135deg, #ef4444, #dc2626);
    border-radius: 50%;
    display: flex;
    justify-content: center;
    align-items: center;
    box-shadow: 0 8px 16px rgba(239,68,68,0.25);
`;

const ActionButton = styled(Box)`
    padding: 12px 28px;
    background: linear-gradient(135deg, #1a1a2e, #0f3460);
    color: white;
    border-radius: 12px;
    font-weight: 700;
    cursor: pointer;
    display: inline-block;
    transition: all 0.2s;
    margin-top: 16px;
    box-shadow: 0 4px 12px rgba(26,26,46,0.25);
    &:hover {
        transform: translateY(-2px);
        box-shadow: 0 6px 18px rgba(26,26,46,0.35);
    }
`;

const PaymentCancel = () => {
    const location = useLocation();
    const navigate = useNavigate();

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const sessionId = params.get("session_id");

        if (sessionId) {
            API.verifyPaymentCancel({ session_id: sessionId })
                .then(res => {
                    console.log("Payment cancel state updated in database", res);
                })
                .catch(err => {
                    console.error("Error updating cancel state:", err);
                });
        }
    }, [location]);

    return (
        <Container>
            <ContentBox>
                <IconBox>
                    <ErrorOutline sx={{ fontSize: 48, color: 'white' }} />
                </IconBox>

                <Typography variant="h4" fontWeight="800" color="#1a1a2e" mb={2}>
                    Payment Cancelled
                </Typography>

                <Typography variant="body1" color="#e94560" fontWeight="bold" mb={2}>
                    Payment Failed
                </Typography>

                <Typography color="#666" mb={4}>
                    Your transaction was cancelled or could not be completed. No charges were made.
                </Typography>

                <ActionButton onClick={() => navigate('/dashboard')}>
                    Back to Dashboard
                </ActionButton>
            </ContentBox>
        </Container>
    );
};

export default PaymentCancel;