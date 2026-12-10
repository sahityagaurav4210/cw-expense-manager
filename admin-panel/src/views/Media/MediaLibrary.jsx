import React, { useMemo } from 'react';
import { Box, Typography, Paper, Tabs, Tab, Chip, Button, IconButton, Tooltip, Stack } from '@mui/material';
import { MaterialReactTable, useMaterialReactTable } from 'material-react-table';
import PermMediaIcon from '@mui/icons-material/PermMedia';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import RefreshIcon from '@mui/icons-material/Refresh';
import VisibilityIcon from '@mui/icons-material/Visibility';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import LockIcon from '@mui/icons-material/Lock';
import PublicIcon from '@mui/icons-material/Public';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';
import DescriptionIcon from '@mui/icons-material/Description';
import ImageIcon from '@mui/icons-material/Image';
import { useMediaLibrary } from '../../hooks/useMediaLibrary';
import useAppCss from '../../hooks/css/useAppCss';
import CircularProgressLoader from '../../components/core/CircularProgressLoader';
import ConfirmationDialog from '../../components/core/ConfirmationDialog';
import UploadMediaDialog from '../../components/dialog/UploadMediaDialog';

const formatSize = (bytes) => {
  if (!bytes) return '0 KB';
  if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
  return `${(bytes / 1024).toFixed(1)} KB`;
};

const formatDateTime = (iso) => {
  if (!iso) return 'N/A';
  try {
    return new Intl.DateTimeFormat('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
};

const MediaLibrary = () => {
  const { GlobalTableCss, GlobalPaperCss } = useAppCss();
  const {
    items,
    filteredItems,
    loading,
    filterTab,
    setFilterTab,
    confirmDialog,
    uploadDialog,
    fetchMedia,
    requestToggleVisibility,
    requestSoftDelete,
    cancelConfirm,
    executeConfirm,
    handleViewFile,
    handleCopyUrl,
  } = useMediaLibrary();

  const columns = useMemo(
    () => [
      {
        accessorKey: 'title',
        header: 'Title & Description',
        size: 200,
        Cell: ({ row }) => (
          <Box>
            <Typography variant="body2" fontWeight={700}>
              {row.original.title}
            </Typography>

            {row.original.description && (
              <Typography variant="caption" color="text.secondary" noWrap display="block">
                {row.original.description}
              </Typography>
            )}
          </Box>
        ),
      },
      {
        accessorKey: 'media_type',
        header: 'Type',
        size: 130,
        Cell: ({ row }) => {
          const isDoc = row.original.media_type === 'DOCUMENT';
          return (
            <Chip
              icon={isDoc ? <DescriptionIcon fontSize="small" /> : <ImageIcon fontSize="small" />}
              label={`${isDoc ? 'Document' : 'Image'} (${row.original.file_ext})`}
              size="small"
              color={isDoc ? 'primary' : 'secondary'}
              variant="outlined"
              sx={{ fontWeight: 600 }}
            />
          );
        },
      },
      {
        accessorKey: 'original_name',
        header: 'File Name',
        size: 180,
      },
      {
        accessorKey: 'file_size',
        header: 'Size',
        size: 100,
        Cell: ({ cell }) => formatSize(cell.getValue()),
      },
      {
        accessorKey: 'visibility',
        header: 'Visibility',
        size: 130,
        Cell: ({ cell }) => {
          const isPublic = cell.getValue() === 'PUBLIC';
          return (
            <Chip
              icon={isPublic ? <PublicIcon fontSize="small" /> : <LockIcon fontSize="small" />}
              label={isPublic ? 'Public' : 'Private'}
              size="small"
              color={isPublic ? 'success' : 'warning'}
              variant="outlined"
              sx={{ fontWeight: 700 }}
            />
          );
        },
      },
      {
        accessorKey: 'created_at',
        header: 'Uploaded At',
        size: 160,
        Cell: ({ cell }) => formatDateTime(cell.getValue()),
      },
      {
        id: 'actions',
        header: 'Actions',
        size: 260,
        enableSorting: false,
        enableColumnFilter: false,
        Cell: ({ row }) => {
          const item = row.original;
          const isPublic = item.visibility === 'PUBLIC';
          return (
            <Stack direction="row" spacing={0.75} alignItems="center">
              <Tooltip title="View / Open HTTP URL">
                <IconButton size="small" color="primary" onClick={() => handleViewFile(item)}>
                  <VisibilityIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Tooltip title={isPublic ? 'Copy Public URL' : 'Copy Private URL (Auth Required)'}>
                <IconButton size="small" color="info" onClick={() => handleCopyUrl(item)}>
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>

              <Tooltip title={isPublic ? 'Make Private' : 'Make Public'}>
                <IconButton
                  color={isPublic ? 'warning' : 'success'}
                  size="small"
                  onClick={() => requestToggleVisibility(item)}
                >
                  {isPublic ? <LockIcon fontSize="small" /> : <PublicIcon fontSize="small" />}
                </IconButton>
              </Tooltip>

              <Tooltip title="Soft delete">
                <IconButton size="small" color="error" onClick={() => requestSoftDelete(item)}>
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
          );
        },
      },
    ],
    [handleViewFile, handleCopyUrl, requestToggleVisibility, requestSoftDelete],
  );

  const table = useMaterialReactTable({
    columns,
    data: filteredItems,
    state: { isLoading: loading },
    enableColumnActions: true,
    enableColumnFilters: true,
    enablePagination: true,
    enableSorting: true,
    initialState: { pagination: { pageSize: 10, pageIndex: 0 } },
    ...GlobalTableCss,
  });

  if (loading && items.length === 0) {
    return <CircularProgressLoader message="Loading, please wait" />;
  }

  return (
    <Box>
      <Paper variant="elevation" elevation={3} sx={GlobalPaperCss}>
        <Box display="flex" alignItems="center" gap={1.5}>
          <PermMediaIcon color="primary" sx={{ fontSize: 32 }} />
          <Box>
            <Typography variant="h5" fontWeight={700} color="primary.main">
              Media &amp; Document Library
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Upload, manage visibility, and soft-delete documents &amp; images.
            </Typography>
          </Box>
        </Box>

        <Box display="flex" alignItems="center" gap={1} my={1} justifyContent="flex-end">
          <Tooltip title="Refresh library">
            <span>
              <IconButton color="primary" onClick={fetchMedia} disabled={loading}>
                <RefreshIcon />
              </IconButton>
            </span>
          </Tooltip>
          <Button
            variant="contained"
            color="primary"
            size="small"
            startIcon={<CloudUploadIcon />}
            onClick={uploadDialog.handleOpen}
            sx={{ textTransform: 'none', fontWeight: 700 }}
          >
            Upload Media
          </Button>
        </Box>

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={filterTab} onChange={(_e, val) => setFilterTab(val)} variant="scrollable" scrollButtons="auto">
            <Tab label={`All (${items.length})`} value="ALL" sx={{ textTransform: 'none', fontWeight: 700 }} />
            <Tab
              label={`Documents (${items.filter((i) => i.media_type === 'DOCUMENT').length})`}
              value="DOCUMENT"
              sx={{ textTransform: 'none', fontWeight: 700 }}
            />
            <Tab
              label={`Images (${items.filter((i) => i.media_type === 'IMAGE').length})`}
              value="IMAGE"
              sx={{ textTransform: 'none', fontWeight: 700 }}
            />
          </Tabs>
        </Box>

        <MaterialReactTable table={table} />
      </Paper>

      <UploadMediaDialog
        open={uploadDialog.open}
        formData={uploadDialog.formData}
        file={uploadDialog.file}
        errors={uploadDialog.errors}
        submitting={uploadDialog.submitting}
        setCaptchaId={uploadDialog.setCaptchaId}
        onClose={uploadDialog.handleClose}
        onChange={uploadDialog.handleChange}
        onFileChange={uploadDialog.handleFileChange}
        onSubmit={uploadDialog.handleSubmit}
      />

      <ConfirmationDialog
        open={confirmDialog.open}
        heading={confirmDialog.heading}
        text={confirmDialog.text}
        isLoading={confirmDialog.loading}
        onSuccess={executeConfirm}
        onCancel={cancelConfirm}
        okBtnTxt={confirmDialog.okBtnTxt}
      />
    </Box>
  );
};

export default MediaLibrary;
