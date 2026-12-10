import React, { useState, useEffect } from "react";
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Tooltip,
  useScrollTrigger,
} from "@mui/material";
import MenuIcon from "@mui/icons-material/Menu";
import LogoutIcon from "@mui/icons-material/Logout";
import ChevronLeftIcon from "@mui/icons-material/ChevronLeft";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useUI } from "../../context/UIContext";
import { logoutAdminApi } from "../../services/auth.service";
import ConfirmationDialog from "../core/ConfirmationDialog";
import AdminSidebar, {
  DRAWER_WIDTH_EXPANDED,
  DRAWER_WIDTH_COLLAPSED,
} from "./AdminSidebar";

const AdminLayout = ({ children }) => {
  const navigate = useNavigate();
  const { clearAuth } = useAuth();
  const { showAlert } = useUI();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [isSidebarExpanded, setIsSidebarExpanded] = useState(true);
  const [logoutDialog, setLogoutDialog] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const [isWindowScrolled, setIsWindowScrolled] = useState(false);

  const sidebarWidth = isSidebarExpanded
    ? DRAWER_WIDTH_EXPANDED
    : DRAWER_WIDTH_COLLAPSED;

  useEffect(() => {
    const handleScroll = () => {
      const offset =
        window.pageYOffset || document.documentElement.scrollTop || 0;
      setIsWindowScrolled(offset > 0);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 0,
  });
  const scrolled = trigger || isWindowScrolled;

  const handleLogoutConfirm = async () => {
    setLoggingOut(true);
    try {
      await logoutAdminApi();
    } catch {
      // Ignore API errors on logout
    } finally {
      setLoggingOut(false);
      setLogoutDialog(false);
      clearAuth();
      showAlert("Logged out from Admin Panel.", "info");
      navigate("/login", { replace: true });
    }
  };

  return (
    <Box
      display="flex"
      flexDirection="column"
      minHeight="100vh"
      sx={{ width: "100%", maxWidth: "100vw", overflowX: "hidden" }}
    >
      {/* Top Navbar Header (matching frontend Header.jsx) */}
      <AppBar
        position="fixed"
        elevation={0}
        color="transparent"
        sx={{
          width: { md: `calc(100% - ${sidebarWidth}px)` },
          ml: { md: `${sidebarWidth}px` },
          background: scrolled
            ? "linear-gradient(135deg, rgba(0, 0, 128, 0.38) 0%, rgba(30, 58, 138, 0.28) 50%, rgba(15, 23, 70, 0.34) 100%)"
            : "linear-gradient(135deg, #000080 0%, #1e3a8a 50%, #0f172a 100%)",
          backdropFilter: scrolled ? "blur(16px) saturate(190%)" : "none",
          WebkitBackdropFilter: scrolled
            ? "blur(16px) saturate(190%)"
            : "none",
          borderBottom: scrolled
            ? "1px solid rgba(255, 255, 255, 0.28)"
            : "1px solid rgba(255, 255, 255, 0.12)",
          boxShadow: scrolled
            ? "0 10px 30px 0 rgba(0, 0, 70, 0.22), inset 0 1px 1px 0 rgba(255, 255, 255, 0.38)"
            : "0 2px 10px 0 rgba(0, 0, 60, 0.12)",
          zIndex: (theme) => theme.zIndex.drawer + 1,
          transition: (theme) =>
            theme.transitions.create(
              [
                "width",
                "margin",
                "background",
                "backdrop-filter",
                "box-shadow",
                "border-bottom",
              ],
              {
                easing: theme.transitions.easing.easeInOut,
                duration: 250,
              }
            ),
        }}
      >
        <Toolbar sx={{ minHeight: { xs: 56, sm: 64 }, px: { xs: 1.5, sm: 3 } }}>
          {/* Mobile menu toggle */}
          <IconButton
            color="inherit"
            edge="start"
            onClick={() => setMobileOpen(!mobileOpen)}
            sx={{
              mr: 0.75,
              display: { md: "none" },
              bgcolor: "rgba(255, 255, 255, 0.12)",
              border: "1px solid rgba(255, 255, 255, 0.2)",
              borderRadius: 2,
              "&:hover": { bgcolor: "rgba(255, 255, 255, 0.24)" },
            }}
            aria-label="Open navigation menu"
          >
            <MenuIcon sx={{ color: "white" }} fontSize="small" />
          </IconButton>

          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
            sx={{ flexGrow: 1, py: 0.5 }}
          >
            <Box display="flex" alignItems="center" gap={1}>
              {/* Desktop Sidebar Toggle / Resize Button in Navbar */}
              <IconButton
                color="inherit"
                onClick={() => setIsSidebarExpanded((prev) => !prev)}
                sx={{
                  display: { xs: "none", md: "inline-flex" },
                  bgcolor: "rgba(255, 255, 255, 0.12)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  borderRadius: 2,
                  p: 0.75,
                  transition: "all 0.2s ease",
                  "&:hover": {
                    bgcolor: "rgba(255, 255, 255, 0.24)",
                    transform: "scale(1.05)",
                  },
                }}
                size="small"
                title={
                  isSidebarExpanded ? "Collapse Sidebar" : "Expand Sidebar"
                }
                aria-label={
                  isSidebarExpanded ? "Collapse Sidebar" : "Expand Sidebar"
                }
              >
                {isSidebarExpanded ? (
                  <ChevronLeftIcon sx={{ color: "white" }} />
                ) : (
                  <ChevronRightIcon sx={{ color: "white" }} />
                )}
              </IconButton>

              <Typography
                variant="h6"
                fontWeight={700}
                noWrap
                sx={{
                  fontSize: { xs: "0.95rem", sm: "1.25rem" },
                  color: "#ffffff",
                  letterSpacing: "0.2px",
                  textShadow: "0 2px 4px rgba(0, 0, 0, 0.25)",
                }}
              >
                CW Expense Tracker — Admin Panel
              </Typography>
            </Box>

            <Tooltip title="Sign out">
              <IconButton
                onClick={() => setLogoutDialog(true)}
                size="small"
                sx={{
                  bgcolor: "rgba(255, 255, 255, 0.12)",
                  border: "1px solid rgba(255, 255, 255, 0.2)",
                  borderRadius: 2,
                  p: 0.75,
                  "&:hover": { bgcolor: "rgba(255, 255, 255, 0.24)" },
                }}
              >
                <LogoutIcon sx={{ color: "white" }} fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        </Toolbar>
      </AppBar>

      <Box
        display="flex"
        flexGrow={1}
        width="100%"
        pt={{ xs: 7, sm: 8 }}
        sx={{ maxWidth: "100vw" }}
      >
        <AdminSidebar
          open={mobileOpen}
          onClose={() => setMobileOpen(false)}
          onLogout={() => setLogoutDialog(true)}
          expandable={true}
          isExpanded={isSidebarExpanded}
          onExpandChange={setIsSidebarExpanded}
        />

        <Box
          component="main"
          flexGrow={1}
          display="flex"
          flexDirection="column"
          bgcolor="background.default"
          width={{ xs: "100%", md: `calc(100% - ${sidebarWidth}px)` }}
          sx={{
            maxWidth: {
              xs: "100vw",
              md: `calc(100vw - ${sidebarWidth}px)`,
            },
            transition: (theme) =>
              theme.transitions.create("width", {
                easing: theme.transitions.easing.sharp,
                duration: theme.transitions.duration.enteringScreen,
              }),
          }}
        >
          <Box flexGrow={1} p={2} display="flex" flexDirection="column" width="100%">
            {children}
          </Box>

          <Box
            component="footer"
            py={1.5}
            px={3}
            textAlign="center"
            borderTop="1px solid #e2e8f0"
            bgcolor="#fff"
          >
            <Typography variant="caption" color="text.secondary">
              © 2026 Coding Works — Expense Manager Admin Portal
            </Typography>
          </Box>
        </Box>
      </Box>

      <ConfirmationDialog
        open={logoutDialog}
        heading="Confirm Logout"
        text="Are you sure you want to log out from the Admin Panel?"
        isLoading={loggingOut}
        onSuccess={handleLogoutConfirm}
        onCancel={() => !loggingOut && setLogoutDialog(false)}
        okBtnTxt="Yes, Logout"
      />
    </Box>
  );
};

export default AdminLayout;
