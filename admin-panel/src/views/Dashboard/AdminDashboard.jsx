import React from "react";
import {
  Box,
  Typography,
  Grid,
  Card,
  CardContent,
  IconButton,
  Tooltip,
  Paper,
} from "@mui/material";
import DashboardIcon from "@mui/icons-material/Dashboard";
import RefreshIcon from "@mui/icons-material/Refresh";
import CalendarMonthIcon from "@mui/icons-material/CalendarMonth";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import AccountBalanceWalletIcon from "@mui/icons-material/AccountBalanceWallet";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import PeopleIcon from "@mui/icons-material/People";
import PersonOffIcon from "@mui/icons-material/PersonOff";
import MoneyOffIcon from "@mui/icons-material/MoneyOff";
import PaidIcon from "@mui/icons-material/Paid";
import TrendingUpIcon from "@mui/icons-material/TrendingUp";
import { useAdminDashboard } from "../../hooks/useAdminDashboard";
import useAppCss from "../../hooks/css/useAppCss";
import CircularProgressLoader from "../../components/core/CircularProgressLoader";

const formatCurrency = (amount) => {
  const num = Number(amount || 0);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(num);
};

const formatCount = (count) => {
  return new Intl.NumberFormat("en-IN").format(Number(count || 0));
};

const AnalyticsCard = ({ card }) => {
  const CardIcon = card.Icon;
  return (
    <Grid item xs={12} sm={6} md={4}>
      <Card
        elevation={2}
        sx={{
          position: "relative",
          overflow: "hidden",
          minHeight: 148,
          borderRadius: 3,
          bgcolor: card.bgTint,
          border: "1px solid",
          borderColor: card.borderTint,
          transition: "transform 0.2s ease, box-shadow 0.2s ease",
          "&:hover": {
            transform: "translateY(-3px)",
            boxShadow: 4,
          },
        }}
      >
        <CardContent sx={{ position: "relative", zIndex: 1, p: 2.5, pr: 8 }}>
          <Typography
            variant="subtitle2"
            fontWeight={700}
            color="text.secondary"
            gutterBottom
          >
            {card.title}
          </Typography>

          <Typography
            variant="h4"
            fontWeight={800}
            sx={{ color: card.color, my: 1, wordBreak: "break-word" }}
          >
            {card.value}
          </Typography>

          <Typography variant="caption" color="text.secondary" fontWeight={500}>
            {card.subtitle}
          </Typography>
        </CardContent>

        <Box
          sx={{
            position: "absolute",
            bottom: 8,
            right: 12,
            color: card.color,
            opacity: 0.18,
            pointerEvents: "none",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          <CardIcon sx={{ fontSize: 64 }} />
        </Box>
      </Card>
    </Grid>
  );
};

const AdminDashboard = () => {
  const { stats, loading, refreshStats } = useAdminDashboard();
  const { GlobalPaperCss } = useAppCss();

  const currentMonthLabel = new Intl.DateTimeFormat("en-IN", {
    month: "long",
    year: "numeric",
  }).format(new Date());

  const expenseAnalyticsCards = [
    {
      key: "monthlyExpensesCount",
      title: "Expenses Added This Month",
      subtitle: `${currentMonthLabel} (All Users)`,
      value: formatCount(stats.monthlyExpensesCount),
      color: "primary.main",
      bgTint: "rgba(0, 0, 128, 0.05)",
      borderTint: "rgba(0, 0, 128, 0.18)",
      Icon: CalendarMonthIcon,
    },
    {
      key: "totalExpensesCount",
      title: "Total Expenses Till Now",
      subtitle: "All-time count (All Users)",
      value: formatCount(stats.totalExpensesCount),
      color: "info.main",
      bgTint: "rgba(2, 136, 209, 0.05)",
      borderTint: "rgba(2, 136, 209, 0.2)",
      Icon: ReceiptLongIcon,
    },
    {
      key: "totalExpensesAmount",
      title: "Total Expense Amount Till Now",
      subtitle: "Cumulative spend (All Users)",
      value: formatCurrency(stats.totalExpensesAmount),
      color: "success.main",
      bgTint: "rgba(46, 125, 50, 0.05)",
      borderTint: "rgba(46, 125, 50, 0.2)",
      Icon: AccountBalanceWalletIcon,
    },
    {
      key: "monthlyExpensesAmount",
      title: "Expense Amount This Month",
      subtitle: `${currentMonthLabel} (All Users)`,
      value: formatCurrency(stats.monthlyExpensesAmount),
      color: "warning.main",
      bgTint: "rgba(237, 108, 2, 0.05)",
      borderTint: "rgba(237, 108, 2, 0.22)",
      Icon: CurrencyRupeeIcon,
    },
    {
      key: "totalRegisteredUsers",
      title: "Total Registered Users",
      subtitle: "Client user accounts",
      value: formatCount(stats.totalRegisteredUsers ?? stats.totalUsers),
      color: "secondary.main",
      bgTint: "rgba(156, 39, 176, 0.05)",
      borderTint: "rgba(156, 39, 176, 0.2)",
      Icon: PeopleIcon,
    },
  ];

  const userAnalyticsCards = [
    {
      key: "incompleteProfileUsersCount",
      title: "Incomplete Profiles (<100%)",
      subtitle: "Users who have not completed full profile",
      value: formatCount(stats.incompleteProfileUsersCount),
      color: "error.main",
      bgTint: "rgba(211, 47, 47, 0.05)",
      borderTint: "rgba(211, 47, 47, 0.2)",
      Icon: PersonOffIcon,
    },
    {
      key: "usersWithoutAnnualIncomeCount",
      title: "Annual Income Not Provided",
      subtitle: "Users without annual income",
      value: formatCount(stats.usersWithoutAnnualIncomeCount),
      color: "warning.main",
      bgTint: "rgba(237, 108, 2, 0.05)",
      borderTint: "rgba(237, 108, 2, 0.22)",
      Icon: MoneyOffIcon,
    },
    {
      key: "usersWithAnnualIncomeCount",
      title: "Annual Income Provided",
      subtitle: "Users with registered annual income",
      value: formatCount(stats.usersWithAnnualIncomeCount),
      color: "success.main",
      bgTint: "rgba(46, 125, 50, 0.05)",
      borderTint: "rgba(46, 125, 50, 0.2)",
      Icon: PaidIcon,
    },
    {
      key: "highestAnnualIncome",
      title: "Highest Annual Income",
      subtitle: "Maximum registered user income",
      value: formatCurrency(stats.highestAnnualIncome),
      color: "primary.main",
      bgTint: "rgba(0, 0, 128, 0.05)",
      borderTint: "rgba(0, 0, 128, 0.18)",
      Icon: TrendingUpIcon,
    },
  ];

  return (
    <Box>
      <Paper sx={{ ...GlobalPaperCss, p: { xs: 2, sm: 3 }, mb: 3 }}>
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
          gap={2}
        >
          <Box display="flex" alignItems="center" gap={1.5}>
            <DashboardIcon color="primary" sx={{ fontSize: 32 }} />
            <Box>
              <Typography variant="h5" fontWeight={700} color="primary.main">
                Admin Dashboard
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Platform-wide expense and user analytics overview
              </Typography>
            </Box>
          </Box>

          <Tooltip title="Refresh Analytics">
            <IconButton
              color="primary"
              onClick={refreshStats}
              disabled={loading}
              aria-label="Refresh analytics"
            >
              <RefreshIcon />
            </IconButton>
          </Tooltip>
        </Box>
      </Paper>

      {loading ? (
        <CircularProgressLoader message="Loading platform analytics..." minHeight="40vh" />
      ) : (
        <Box display="flex" flexDirection="column" gap={4}>
          <Box>
            <Typography variant="h6" fontWeight={700} color="text.primary" mb={2}>
              Expense & Platform Overview
            </Typography>
            <Grid container spacing={3}>
              {expenseAnalyticsCards.map((card) => (
                <AnalyticsCard key={card.key} card={card} />
              ))}
            </Grid>
          </Box>

          <Box>
            <Typography variant="h6" fontWeight={700} color="text.primary" mb={2}>
              User Profile & Annual Income Analytics
            </Typography>
            <Grid container spacing={3}>
              {userAnalyticsCards.map((card) => (
                <AnalyticsCard key={card.key} card={card} />
              ))}
            </Grid>
          </Box>
        </Box>
      )}
    </Box>
  );
};

export default AdminDashboard;
