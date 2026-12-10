import React from "react";
import { Box, CircularProgress, Typography } from "@mui/material";

const CircularProgressLoader = ({ message = "Loading, please wait", minHeight = "40vh" }) => {
  return (
    <Box
      display="flex"
      flexDirection="column"
      alignItems="center"
      justifyContent="center"
      minHeight={minHeight}
      gap={2}
    >
      <CircularProgress size={40} color="primary" />
      <Typography variant="body2" color="text.secondary" fontWeight={600}>
        {message}
      </Typography>
    </Box>
  );
};

export default CircularProgressLoader;
