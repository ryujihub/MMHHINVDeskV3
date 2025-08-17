import React from 'react';
import { Box, Typography, Card, CardContent } from '@mui/material';

const Settings = () => {
  return (
    <Box>
      <Typography variant="h4" component="h1" sx={{ fontWeight: 'bold', mb: 3 }}>
        Settings
      </Typography>
      <Card>
        <CardContent>
          <Typography variant="body1" color="text.secondary">
            System settings page - Coming soon!
          </Typography>
        </CardContent>
      </Card>
    </Box>
  );
};

export default Settings;
