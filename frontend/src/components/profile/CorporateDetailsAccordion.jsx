import React from 'react';
import {
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Box,
  Typography,
  TextField,
  MenuItem,
  InputAdornment,
  Divider,
  Chip,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import WorkOutlineIcon from '@mui/icons-material/WorkOutline';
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

const CorporateDetailsAccordion = ({
  expanded,
  onToggle,
  isEdit,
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
          <WorkOutlineIcon color="primary" fontSize="small" />
          <Typography fontWeight={600}>Corporate Details</Typography>
        </Box>
      </AccordionSummary>

      <AccordionDetails sx={{ pt: 0 }}>
        {isEdit ? (
          <Box display="flex" flexDirection="column" gap={2.5} pt={1}>
            <TextField
              select
              label="Employment Type *"
              name="employment_type"
              value={formData.employment_type}
              onChange={onChange}
              required
              fullWidth
            >
              <MenuItem value="Salaried">Salaried</MenuItem>
              <MenuItem value="Self-Employed">Self-Employed</MenuItem>
            </TextField>

            <TextField
              label="Annual Income (INR)"
              name="annual_income"
              type="number"
              value={formData.annual_income}
              onChange={onChange}
              fullWidth
              inputProps={{ min: 0, step: 'any' }}
              helperText={
                formData.annual_income
                  ? `₹${Number(formData.annual_income).toLocaleString('en-IN')} per annum`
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

            <TextField
              label="Organization Name"
              name="organization_name"
              value={formData.organization_name}
              onChange={onChange}
              fullWidth
              inputProps={{ maxLength: 120 }}
              helperText="Optional"
            />

            <TextField
              label="Designation"
              name="designation"
              value={formData.designation}
              onChange={onChange}
              fullWidth
              inputProps={{ maxLength: 100 }}
              helperText="Optional"
            />

            <TextField
              label="Industry"
              name="industry"
              value={formData.industry}
              onChange={onChange}
              fullWidth
              inputProps={{ maxLength: 80 }}
              helperText="Optional"
            />

            <TextField
              select
              label="Organization Type"
              name="organization_type"
              value={formData.organization_type}
              onChange={onChange}
              fullWidth
              helperText="Optional"
            >
              <MenuItem value="">None</MenuItem>
              <MenuItem value="Government">Government</MenuItem>
              <MenuItem value="Private">Private</MenuItem>
              <MenuItem value="Semi-Govt">Semi-Govt</MenuItem>
            </TextField>
          </Box>
        ) : (
          <Box>
            <DetailRow
              label="Employment Type"
              value={
                formData.employment_type ? (
                  <Chip
                    label={formData.employment_type}
                    size="small"
                    color="primary"
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
                ) : (
                  <NotApplicableChip />
                )
              }
            />
            <Divider />
            <DetailRow
              label="Annual Income (INR)"
              value={
                formData.annual_income !== '' &&
                formData.annual_income !== null &&
                formData.annual_income !== undefined ? (
                  <Typography variant="body1" fontWeight={600}>
                    ₹{Number(formData.annual_income).toLocaleString('en-IN')} per annum
                  </Typography>
                ) : (
                  <NotApplicableChip />
                )
              }
            />
            <Divider />
            <DetailRow
              label="Organization Name"
              value={
                formData.organization_name ? (
                  <Typography variant="body1" fontWeight={500}>
                    {formData.organization_name}
                  </Typography>
                ) : (
                  <NotApplicableChip />
                )
              }
            />
            <Divider />
            <DetailRow
              label="Designation"
              value={
                formData.designation ? (
                  <Typography variant="body1" fontWeight={500}>
                    {formData.designation}
                  </Typography>
                ) : (
                  <NotApplicableChip />
                )
              }
            />
            <Divider />
            <DetailRow
              label="Industry"
              value={
                formData.industry ? (
                  <Typography variant="body1" fontWeight={500}>
                    {formData.industry}
                  </Typography>
                ) : (
                  <NotApplicableChip />
                )
              }
            />
            <Divider />
            <DetailRow
              label="Organization Type"
              value={
                formData.organization_type ? (
                  <Chip
                    label={formData.organization_type}
                    size="small"
                    color="secondary"
                    variant="outlined"
                    sx={{ fontWeight: 600 }}
                  />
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

export default CorporateDetailsAccordion;
