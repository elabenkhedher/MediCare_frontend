'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { ArrowLeft, Settings, DollarSign } from 'lucide-react';
import api from '@/lib/api';
import axios from 'axios';

interface ConsultationPrice {
  id: number;
  price: string;
  updated_at: string;
}

export default function SettingsPage() {
  const [consultationPrice, setConsultationPrice] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadSettings();
  }, []);

  const loadSettings = async () => {
    try {
      setLoading(true);
      const response = await api.get('/api/finances/consultation-price/');
      setConsultationPrice(response.data.price);
    } catch (err: unknown) {
      console.error('Failed to load settings:', err);
      if (axios.isAxiosError(err) && err.response?.status === 500) {
        setError('Erreur serveur. Veuillez réessayer plus tard.');
      } else {
        setError('Erreur lors du chargement des paramètres');
      }
    } finally {
      setLoading(false);
    }
  };

  const saveSettings = async () => {
    try {
      setSaving(true);
      setError(null);

      const price = parseFloat(consultationPrice);
      if (isNaN(price) || price < 0) {
        setError('Veuillez entrer un prix valide');
        return;
      }

      await api.patch('/api/finances/consultation-price/', {
        price: price.toFixed(2)
      });

      alert('Paramètres sauvegardés avec succès !');
      await loadSettings(); // Refresh settings after save
    } catch (err: unknown) {
      console.error('Failed to save settings:', err);
      if (axios.isAxiosError(err)) {
        if (err.response?.status === 500) {
          setError('Erreur serveur. Veuillez réessayer plus tard.');
        } else if (err.response?.status === 403) {
          setError('Accès refusé. Vous devez être administrateur.');
        } else {
          setError('Erreur lors de la sauvegarde');
        }
      } else {
        setError('Erreur lors de la sauvegarde');
      }
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-64"></div>
          <div className="h-32 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          onClick={() => window.history.back()}
        >
          <ArrowLeft className="mr-2 h-4 w-4" />
          Retour
        </Button>
        <h1 className="text-2xl font-bold flex items-center gap-2">
          <Settings className="h-7 w-7" />
          Paramètres système
        </h1>
      </div>

      {/* Consultation Price Settings */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <DollarSign className="h-5 w-5" />
            Prix des consultations
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="max-w-md">
            <Label htmlFor="consultationPrice">Prix par défaut d'une consultation (DT)</Label>
            <div className="relative mt-2">
              <Input
                id="consultationPrice"
                type="number"
                step="0.01"
                min="0"
                value={consultationPrice}
                onChange={(e) => setConsultationPrice(e.target.value)}
                placeholder="50.00"
                className="pr-12"
              />
              <span className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground">DT</span>
            </div>
            <p className="text-sm text-muted-foreground mt-1">
              Ce prix sera utilisé pour générer automatiquement les factures lors des consultations.
            </p>
          </div>

          {error && (
            <div className="p-3 bg-destructive/10 text-destructive rounded-lg">
              {error}
            </div>
          )}

          <Button
            onClick={saveSettings}
            disabled={saving}
            className="w-full max-w-md"
          >
            {saving ? 'Sauvegarde en cours...' : 'Sauvegarder les paramètres'}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}