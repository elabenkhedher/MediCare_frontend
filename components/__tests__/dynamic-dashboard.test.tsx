import { render, screen, waitFor } from '@testing-library/react';
import { DynamicDashboard } from '../../lib/dynamic-dashboard';
import { useRouter } from 'next/navigation';
import { useToast } from '@/hooks/use-toast';
import { useLanguage } from '@/hooks/use-language';
import axios from 'axios';

// Mock des hooks et modules
jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}));

jest.mock('@/hooks/use-toast', () => ({
  useToast: jest.fn(),
}));

jest.mock('@/hooks/use-language', () => ({
  useLanguage: jest.fn(),
}));

jest.mock('axios');

const mockUser = {
  id: '1',
  username: 'testuser',
  first_name: 'Test',
  last_name: 'User',
  email: 'test@example.com',
  role: 'doctor',
  status: 'active',
  joinDate: '2023-01-01',
};

describe('DynamicDashboard', () => {
  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({
      push: jest.fn(),
    });
    
    (useToast as jest.Mock).mockReturnValue({
      toast: jest.fn(),
    });
    
    (useLanguage as jest.Mock).mockReturnValue({
      t: (key: string) => key,
    });
  });

  it('should render loading state initially', () => {
    render(<DynamicDashboard initialUser={null} />);
    expect(screen.getByText('Loading dashboard...')).toBeInTheDocument();
  });

  it('should render doctor dashboard when user is a doctor', async () => {
    (axios.get as jest.Mock)
      .mockResolvedValueOnce({ data: [] }) // Appointments
      .mockResolvedValueOnce({ data: [] }); // Patients

    render(<DynamicDashboard initialUser={mockUser} />);

    await waitFor(() => {
      expect(screen.getByText('Today\'s Appointments')).toBeInTheDocument();
      expect(screen.getByText('Active Patients')).toBeInTheDocument();
      expect(screen.getByText('Pending Consultations')).toBeInTheDocument();
    });
  });

  it('should handle API errors gracefully', async () => {
    const mockToast = jest.fn();
    (useToast as jest.Mock).mockReturnValue({
      toast: mockToast,
    });

    (axios.get as jest.Mock).mockRejectedValue(new Error('API Error'));

    render(<DynamicDashboard initialUser={mockUser} />);

    await waitFor(() => {
      expect(mockToast).toHaveBeenCalledWith({
        title: 'Error',
        description: 'Failed to fetch doctor data. Please try again.',
        variant: 'destructive',
      });
    });
  });

  it('should render patient dashboard when user is a patient', async () => {
    const patientUser = { ...mockUser, role: 'patient' };
    
    (axios.get as jest.Mock)
      .mockResolvedValueOnce({ data: [] }) // Appointments
      .mockResolvedValueOnce({ data: [] }) // Prescriptions
      .mockResolvedValueOnce({ data: {} }); // Medical Records

    render(<DynamicDashboard initialUser={patientUser} />);

    await waitFor(() => {
      expect(screen.getByText('Health Summary')).toBeInTheDocument();
      expect(screen.getByText('Active Prescriptions')).toBeInTheDocument();
      expect(screen.getByText('Upcoming Appointments')).toBeInTheDocument();
    });
  });

  it('should render secretary dashboard when user is a secretary', async () => {
    const secretaryUser = { ...mockUser, role: 'secretary' };
    
    (axios.get as jest.Mock)
      .mockResolvedValueOnce({ data: [] }) // Doctors
      .mockResolvedValueOnce({ data: [] }); // Appointments

    render(<DynamicDashboard initialUser={secretaryUser} />);

    await waitFor(() => {
      expect(screen.getByText('Doctors')).toBeInTheDocument();
    });
  });

  it('should render admin dashboard when user is an admin', async () => {
    const adminUser = { ...mockUser, role: 'admin' };
    
    (axios.get as jest.Mock)
      .mockResolvedValueOnce({ data: [] }) // Users
      .mockResolvedValueOnce({ data: [] }); // Stats

    render(<DynamicDashboard initialUser={adminUser} />);

    await waitFor(() => {
      expect(screen.getByText('Users')).toBeInTheDocument();
    });
  });
});