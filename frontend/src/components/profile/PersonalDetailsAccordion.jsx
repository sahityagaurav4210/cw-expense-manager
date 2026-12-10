import React from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
  Typography,
  TextField,
  Divider,
  InputAdornment,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import BadgeIcon from '@mui/icons-material/Badge';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import NotApplicableChip from '../core/NotApplicableChip';

const DetailRow = ({ label, value }) => (
  <Box
    display="flex"
    flexDirection={{ xs: 'column', sm: 'row' }}
    justifyContent="space-between"
    alignItems={{ xs: 'flex-start', sm: 'center' }}
    py={1.25}
    gap={0.5}
  >
    <Typography variant="body2" color="text.secondary" fontWeight={600}>
      {label}
    </Typography>
    <Box>{value}</Box>
  </Box>
);

const PersonalDetailsAccordion = ({
  expanded,
  onToggle,
  isEdit,
  email,
  formData,
  onChange,
}) => {
  return (
    <Accordion
      expanded={expanded}
      onChange={onToggle}
      variant="outlined"
      sx={{ borderRadius: '10px !important', '&:before': { display: 'none' } }}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Box display="flex" alignItems="center" gap={1.5}>
          <BadgeIcon color="primary" fontSize="small" />
          <Typography fontWeight={600}>Personal Details</Typography>
        </Box>
      </AccordionSummary>

      <AccordionDetails sx={{ pt: 0 }}>
        {isEdit ? (
          <Box display="flex" flexDirection="column" gap={2.5} pt={1}>
            <TextField
              label="Email Address"
              value={email}
              disabled
              fullWidth
              helperText="Email address cannot be changed."
            />
            <TextField
              label="Full Name *"
              name="name"
              value={formData.name}
              onChange={onChange}
              required
              fullWidth
              inputProps={{ maxLength: 32 }}
            />
            <TextField
              label="Phone Number"
              name="phone_no"
              value={formData.phone_no}
              onChange={onChange}
              fullWidth
              inputProps={{ maxLength: 10 }}
              helperText="10-digit Indian mobile number"
            />
            <TextField
              label="City"
              name="city"
              value={formData.city}
              onChange={onChange}
              fullWidth
              inputProps={{ maxLength: 80 }}
              helperText="Optional"
            />
            <TextField
              label="State"
              name="state"
              value={formData.state}
              onChange={onChange}
              fullWidth
              inputProps={{ maxLength: 80 }}
              helperText="Optional"
            />
            <TextField
              label="Country"
              name="country"
              value={formData.country}
              onChange={onChange}
              fullWidth
              inputProps={{ maxLength: 80 }}
              helperText="Optional"
            />
            <TextField
              label="Monthly Savings Goal (INR)"
              name="monthly_savings_goal"
              type="number"
              value={formData.monthly_savings_goal}
              onChange={onChange}
              fullWidth
              inputProps={{ min: 0, step: 'any' }}
              helperText={
                formData.monthly_savings_goal
                  ? `₹${Number(formData.monthly_savings_goal).toLocaleString('en-IN')} per month`
                  : 'Optional (in Indian Rupees ₹)'
              }
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <CurrencyRupeeIcon fontSize="small" />
                  </InputAdornment>
                ),
              }}
            />
          </Box>
        ) : (
          <Box>
            <DetailRow
              label="Full Name"
              value={
                formData.name ? (
                  <Typography variant="body1" fontWeight={600}>
                    {formData.name}
                  </Typography>
                ) : (
                  <NotApplicableChip />
                )
              }
            />
            <Divider />
            <DetailRow
              label="Email Address"
              value={
                email ? (
                  <Typography variant="body1" fontWeight={500}>
                    {email}
                  </Typography>
                ) : (
                  <NotApplicableChip />
                )
              }
            />
            <Divider />
            <DetailRow
              label="Phone Number"
              value={
                formData.phone_no ? (
                  <Typography variant="body1" fontWeight={500}>
                    {formData.phone_no}
                  </Typography>
                ) : (
                  <NotApplicableChip />
                )
              }
            />
            <Divider />
            <DetailRow
              label="City"
              value={
                formData.city ? (
                  <Typography variant="body1" fontWeight={500}>
                    {formData.city}
                  </Typography>
                ) : (
                  <NotApplicableChip />
                )
              }
            />
            <Divider />
            <DetailRow
              label="State"
              value={
                formData.state ? (
                  <Typography variant="body1" fontWeight={500}>
                    {formData.state}
                  </Typography>
                ) : (
                  <NotApplicableChip />
                )
              }
            />
            <Divider />
            <DetailRow
              label="Country"
              value={
                formData.country ? (
                  <Typography variant="body1" fontWeight={500}>
                    {formData.country}
                  </Typography>
                ) : (
                  <NotApplicableChip />
                )
              }
            />
            <Divider />
            <DetailRow
              label="Monthly Savings Goal (INR)"
              value={
                formData.monthly_savings_goal !== '' &&
                formData.monthly_savings_goal !== null &&
                formData.monthly_savings_goal !== undefined ? (
                  <Typography variant="body1" fontWeight={600}>
                    ₹{Number(formData.monthly_savings_goal).toLocaleString('en-IN')} per month
                  </Typography>
                ) : (
                  <NotApplicableChip />
                )
              }
            />
          </Box>
        )}
      </AccordionDetails>
    </Accordion>
  );
};

export default PersonalDetailsAccordion;
