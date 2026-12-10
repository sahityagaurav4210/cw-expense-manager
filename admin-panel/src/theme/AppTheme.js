import { createTheme } from "@mui/material";

const AppTheme = (fontSize = 14) =>
  createTheme({
    typography: {
      fontFamily: "'Inter', 'Roboto', 'Helvetica', 'Arial', sans-serif",
      fontSize: fontSize,
    },
    palette: {
      primary: { main: "#000080", A700: "#2563eb", hover: "#000066" },
      secondary: {
        main: "#737373",
        A100: "#cbd5e1",
        A200: "#e2e8f0",
        A50: "#f1f5f9",
        A700: "#e0e0e0",
      },
      success: { main: "#228B22", hover: "#1e7b1e" },
      error: { main: "#b91c1c", hover: "#dc2626" },
      warning: { main: "#ff9933", hover: "#e68a00" },
      background: { default: "#f4f6f8", paper: "#ffffff" },
    },
    components: {
      MuiButton: {
        styleOverrides: {
          root: {
            borderRadius: "8px",
            fontFamily: "'Inter', sans-serif",
            fontWeight: "bold",
            padding: "0.50rem 1.5rem",
            transition: "all 0.25s ease-in-out",
          },
        },
      },
      MuiPaper: { styleOverrides: { root: { borderRadius: 12 } } },
      MuiChip: { styleOverrides: { root: { borderRadius: 16 } } },
      MuiTextField: {
        defaultProps: {
          variant: "outlined",
          size: "small",
        },
      },
    },
  });

export default AppTheme;
