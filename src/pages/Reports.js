import React from 'react';
import { Box, Typography, Card, CardContent } from '@mui/material';

const Reports = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 3 }}>
        Reports & Analytics
      </Typography>
      <Card>
        <CardContent>
          <Typography variant="body1" color="text.secondary">
            Reports and analytics page - Coming soon!
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Reports;
