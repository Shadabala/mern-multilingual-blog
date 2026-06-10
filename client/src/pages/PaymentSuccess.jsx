import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Typography, Box, styled, CircularProgress } from '@mui/material';
import { CheckCircleOutline, ErrorOutline } from '@mui/icons-material';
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
    transition: all 0.3s ease;
`;

const IconBox = styled(Box)(({ status }) => ({
    width: '80px',
    height: '80px',
    margin: '0 auto 24px',

    background:
        status === 'success'
            ? 'linear-gradient(135deg, #10b981, #059669)'
            : status === 'error'
                ? 'linear-gradient(135deg, #ef4444, #dc2626)'
                : 'linear-gradient(135deg, #3b82f6, #2563eb)',

    borderRadius: '50%',
    display: 'flex',
    justifyContent: 'center',
    alignItems: 'center',

    boxShadow:
        status === 'success'
            ? '0 8px 16px rgba(0,0,0,0.1), 0 0 0 8px rgba(16,185,129,0.15)'
            : status === 'error'
                ? '0 8px 16px rgba(0,0,0,0.1), 0 0 0 8px rgba(239,68,68,0.15)'
                : '0 8px 16px rgba(0,0,0,0.1), 0 0 0 8px rgba(59,130,246,0.15)',
}));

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

const PaymentSuccess = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const [status, setStatus] = useState('verifying'); // verifying, success, error
    const [message, setMessage] = useState('Verifying your payment, please wait...');

    useEffect(() => {
        const params = new URLSearchParams(location.search);
        const sessionId = params.get("session_id");

        if (!sessionId) {
            setStatus('error');
            setMessage('Invalid verification URL. Session ID is missing.');
            return;
        }

        const verifyPayment = async () => {
            try {
                const response = await API.verifyPaymentSuccess({ session_id: sessionId });

                if (response.isSuccess && response.data?.success) {
                    setStatus('success');
                    setMessage('Your post has been successfully upgraded to Premium!');
                } else {
                    setStatus('error');
                    setMessage(response.data?.message || 'We could not verify your payment. Please contact support.');
                }
            } catch (err) {
                console.error("Verification error:", err);
                setStatus('error');
                setMessage('An error occurred while verifying your payment.');
            }
        };

        verifyPayment();

        // Redirect after 5 seconds to Dashboard
        const timer = setTimeout(() => {
            navigate('/dashboard');
        }, 5500);

        return () => clearTimeout(timer);
    }, [location, navigate]);

    return (
        <Container>
            <ContentBox>
                <IconBox status={status}>
                    {status === 'verifying' && <CircularProgress size={36} sx={{ color: 'white' }} />}
                    {status === 'success' && <CheckCircleOutline sx={{ fontSize: 48, color: 'white' }} />}
                    {status === 'error' && <ErrorOutline sx={{ fontSize: 48, color: 'white' }} />}
                </IconBox>

                <Typography variant="h4" fontWeight="800" color="#1a1a2e" mb={2}>
                    {status === 'verifying' ? 'Processing...' :
                        status === 'success' ? 'Payment Successful!' : 'Verification Failed'}
                </Typography>

                <Typography variant="body1" color="#666" mb={4} sx={{ minHeight: '48px', px: 2 }}>
                    {message}
                </Typography>

                {status !== 'verifying' && (
                    <ActionButton onClick={() => navigate('/dashboard')}>
                        Go to Dashboard
                    </ActionButton>
                )}
            </ContentBox>
        </Container>
    );
};

export default PaymentSuccess;