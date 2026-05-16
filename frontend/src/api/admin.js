import client from './client';

export const getAdminStats = async () => {
    const response = await client.get('/api/admin/stats');
    return response.data;
};

export const getUsers = async () => {
    const response = await client.get('/api/admin/users');
    return response.data;
};

export const getAllInterviews = async () => {
    const response = await client.get('/api/admin/interviews-all');
    return response.data;
};

export const deleteRecruiter = async (userId) => {
    const response = await client.delete(`/api/admin/recruiters/${userId}`);
    return response.data;
};
