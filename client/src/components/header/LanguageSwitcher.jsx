import { useTranslation } from "react-i18next";
import { styled } from "@mui/material/styles";

const Select = styled("select")({
    padding: "8px 12px",
    borderRadius: "20px",
    border: "1px solid rgba(255, 255, 255, 0.2)",
    background: "rgba(18, 55, 171, 0.1)",
    color: "#fff",
    fontSize: "14px",
    fontWeight: 500,
    cursor: "pointer",

    "&:focus": {
        outline: "none",
    },

    "& option": {
        background: "#1a1a2e",
        color: "#fff",
    },
});

function LanguageSwitcher() {
    const { i18n } = useTranslation();

    const changeLanguage = (lang) => {
        i18n.changeLanguage(lang);
    };

    return (
        <Select
            value={i18n.language}
            onChange={(e) => changeLanguage(e.target.value)}
        >
            <option value="en">English</option>
            <option value="hi">हिन्दी</option>
            <option value="ar">العربية</option>
        </Select>
    );
}

export default LanguageSwitcher;