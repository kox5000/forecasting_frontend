'use client';

import { useEffect, useState } from 'react';
import { ProtectedRoute } from '@/components/protected-route';
import { DashboardSidebar } from '@/components/dashboard-sidebar';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { salesApi } from '@/lib/api-client';
import { toast } from 'sonner';
import { Plus, Trash2, Edit2, Search } from 'lucide-react';

interface Sale {
  id: number;
  product_id: number;
  quantity: number;
  revenue: number;
  region: string;
  date: string;
  product?: { name: string };
}

const regionGroups = [
  {
    label: 'Americas',
    options: [
      'North America',
      'South America',
      'Central America',
      'Caribbean',
      'Mexico',
      'United States',
      'Canada',
      'Brazil',
      'Argentina',
    ],
  },
  {
    label: 'EMEA',
    options: [
      'Europe',
      'Middle East',
      'Africa',
      'Gulf',
      'United Kingdom',
      'Germany',
      'France',
      'United Arab Emirates',
      'South Africa',
    ],
  },
  {
    label: 'APAC',
    options: [
      'Asia',
      'East Asia',
      'Southeast Asia',
      'South Asia',
      'Oceania',
      'China',
      'Japan',
      'India',
      'Australia',
    ],
  },
  {
    label: 'Other',
    options: ['Global', 'Remote', 'Online', 'Other'],
  },
];

function SalesContent() {
  const [sales, setSales] = useState<Sale[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [formData, setFormData] = useState({
    product_id: '',
    quantity: '',
    revenue: '',
    region: '',
    date: new Date().toISOString().split('T')[0],
  });
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    loadSales();
  }, []);

  const loadSales = async () => {
    try {
      setIsLoading(true);
      const result = await salesApi.list();
      if (result.success && result.data) {
        setSales(result.data.data || []);
      }
      console.log(result.data?.data);
    } catch (error) {
      toast.error('Failed to load sales');
    } finally {
      setIsLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors[name];
        return newErrors;
      });
    }
  };

  const handleRegionChange = (value: string) => {
    setFormData(prev => ({ ...prev, region: value }));
    if (errors.region) {
      setErrors(prev => {
        const newErrors = { ...prev };
        delete newErrors.region;
        return newErrors;
      });
    }
  };

  const validateForm = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.product_id) newErrors.product_id = 'Product is required';
    if (!formData.quantity) newErrors.quantity = 'Quantity is required';
    else if (isNaN(Number(formData.quantity))) newErrors.quantity = 'Quantity must be a number';
    if (!formData.revenue) newErrors.revenue = 'revenue is required';
    else if (isNaN(Number(formData.revenue))) newErrors.revenue = 'revenue must be a number';
    if (!formData.region) newErrors.region = 'Region is required';
    if (!formData.date) newErrors.date = 'Date is required';

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!validateForm()) return;

    try {
      if (editingId) {
        await salesApi.update(editingId, {
          product_id: Number(formData.product_id),
          quantity: Number(formData.quantity),
          revenue: Number(formData.revenue),
          region: formData.region,
          date: formData.date,
        });
        toast.success('Sale updated successfully');
      } else {
        await salesApi.create({
          product_id: Number(formData.product_id),
          quantity: Number(formData.quantity),
          revenue: Number(formData.revenue),
          region: formData.region,
          date: formData.date,
        });
        toast.success('Sale recorded successfully');
      }

      setFormData({
        product_id: '',
        quantity: '',
        revenue: '',
        region: '',
        date: new Date().toISOString().split('T')[0],
      });
      setEditingId(null);
      setIsDialogOpen(false);
      await loadSales();
    } catch (error) {
      toast.error('Failed to save sale');
    }
  };

  const handleEdit = (sale: Sale) => {
    setFormData({
      product_id: String(sale.product_id),
      quantity: String(sale.quantity),
      revenue: String(sale.revenue),
      region: sale.region,
      date: sale.date,
    });
    setEditingId(sale.id);
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: number) => {
    try {
      await salesApi.delete(id);
      toast.success('Sale deleted successfully');
      await loadSales();
    } catch (error) {
      toast.error('Failed to delete sale');
    }
    setDeleteId(null);
  };

  const filteredSales = sales.filter(s =>
    s.product?.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.region.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="min-h-screen bg-background lg:flex">
      <DashboardSidebar />

      <main className="lg:w-[calc(100vw-18rem)] p-4 lg:p-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-foreground mb-2">Sales</h1>
          <p className="text-muted-foreground">Record and manage sales transactions</p>
        </div>

        {/* Controls */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-3 w-4 h-4 text-muted-foreground" />
            <Input
              placeholder="Search by product or region..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-input border-border text-foreground"
            />
          </div>

          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button
                className="bg-primary text-primary-foreground hover:opacity-90"
                onClick={() => {
                  setEditingId(null);
                  setFormData({
                    product_id: '',
                    quantity: '',
                    revenue: '',
                    region: '',
                    date: new Date().toISOString().split('T')[0],
                  });
                }}
              >
                <Plus className="w-4 h-4 mr-2" />
                Record Sale
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-card border-border">
              <DialogHeader>
                <DialogTitle className="text-foreground">
                  {editingId ? 'Edit Sale' : 'Record Sale'}
                </DialogTitle>
                <DialogDescription className="text-muted-foreground">
                  {editingId ? 'Update the sale details below.' : 'Record a new sales transaction.'}
                </DialogDescription>
              </DialogHeader>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <Label className="text-foreground mb-2 block">Product ID</Label>
                  <Input
                    name="product_id"
                    type="number"
                    value={formData.product_id}
                    onChange={handleInputChange}
                    className="bg-input border-border text-foreground"
                    placeholder="Product ID"
                  />
                  {errors.product_id && (
                    <p className="text-destructive text-sm mt-1">{errors.product_id}</p>
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label className="text-foreground mb-2 block">Quantity</Label>
                    <Input
                      name="quantity"
                      type="number"
                      value={formData.quantity}
                      onChange={handleInputChange}
                      className="bg-input border-border text-foreground"
                      placeholder="0"
                    />
                    {errors.quantity && (
                      <p className="text-destructive text-sm mt-1">{errors.quantity}</p>
                    )}
                  </div>

                  <div>
                    <Label className="text-foreground mb-2 block">revenue</Label>
                    <Input
                      name="revenue"
                      type="number"
                      step="0.01"
                      value={formData.revenue}
                      onChange={handleInputChange}
                      className="bg-input border-border text-foreground"
                      placeholder="0.00"
                    />
                    {errors.revenue && (
                      <p className="text-destructive text-sm mt-1">{errors.revenue}</p>
                    )}
                  </div>
                </div>

                <div>
                  <Label className="text-foreground mb-2 block">Region</Label>
                  <Select value={formData.region} onValueChange={handleRegionChange}>
                    <SelectTrigger className="w-full bg-input border-border text-foreground" aria-label="Sale region">
                      <SelectValue placeholder="Select a region" />
                    </SelectTrigger>
                    <SelectContent>
                      {regionGroups.map((group) => (
                        <SelectGroup key={group.label}>
                          <SelectLabel>{group.label}</SelectLabel>
                          {group.options.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectGroup>
                      ))}
                    </SelectContent>
                  </Select>
                  {errors.region && (
                    <p className="text-destructive text-sm mt-1">{errors.region}</p>
                  )}
                </div>

                <div>
                  <Label className="text-foreground mb-2 block">Date</Label>
                  <Input
                    name="date"
                    type="date"
                    value={formData.date}
                    onChange={handleInputChange}
                    className="bg-input border-border text-foreground"
                  />
                  {errors.date && (
                    <p className="text-destructive text-sm mt-1">{errors.date}</p>
                  )}
                </div>

                <Button type="submit" className="w-full bg-primary text-primary-foreground hover:opacity-90">
                  {editingId ? 'Update Sale' : 'Record Sale'}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Sales Table */}
        <Card className="border-border overflow-hidden">
          {isLoading ? (
            <div className="p-6 space-y-3">
              {[...Array(5)].map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : filteredSales.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border bg-secondary">
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                      Product
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">
                      Product ID
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">
                      Quantity
                    </th>
                    <th className="px-6 py-3 text-right text-sm font-semibold text-foreground">
                      revenue
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                      Region
                    </th>
                    <th className="px-6 py-3 text-left text-sm font-semibold text-foreground">
                      Date
                    </th>
                    <th className="px-6 py-3 text-center text-sm font-semibold text-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {filteredSales.map((sale) => (
                    <tr key={sale.id} className="border-b border-border hover:bg-secondary/50">
                      <td className="px-6 py-4 text-foreground">
                        {sale.product?.name || `Product #${sale.product_id}`}
                      </td>
                      <td className="px-6 py-4 text-right text-foreground">{sale.product_id}</td>
                      <td className="px-6 py-4 text-right text-foreground">{sale.quantity}</td>
                      <td className="px-6 py-4 text-right text-foreground">
                        ${Number(sale.revenue).toFixed(2)}
                      </td>
                      <td className="px-6 py-4 text-foreground">{sale.region}</td>
                      <td className="px-6 py-4 text-foreground">
                        {new Date(sale.date).toLocaleDateString()}
                      </td>
                      <td className="px-6 py-4 flex items-center justify-center gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleEdit(sale)}
                          className="text-primary hover:bg-primary/10"
                        >
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setDeleteId(sale.id)}
                          className="text-destructive hover:bg-destructive/10"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="p-12 text-center">
              <p className="text-muted-foreground">
                {searchTerm ? 'No sales found.' : 'No sales recorded yet. Create one to get started.'}
              </p>
            </div>
          )}
        </Card>

        {/* Delete confirmation dialog */}
        <AlertDialog open={deleteId !== null} onOpenChange={(open) => !open && setDeleteId(null)}>
          <AlertDialogContent className="bg-card border-border">
            <AlertDialogHeader>
              <AlertDialogTitle className="text-foreground">Delete Sale</AlertDialogTitle>
              <AlertDialogDescription className="text-muted-foreground">
                Are you sure you want to delete this sale? This action cannot be undone.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <div className="flex gap-4 justify-end">
              <AlertDialogCancel className="border-border">Cancel</AlertDialogCancel>
              <AlertDialogAction
                onClick={() => deleteId && handleDelete(deleteId)}
                className="bg-destructive text-destructive-foreground hover:opacity-90"
              >
                Delete
              </AlertDialogAction>
            </div>
          </AlertDialogContent>
        </AlertDialog>
      </main>
    </div>
  );
}

export default function SalesPage() {
  return (
    <ProtectedRoute>
      <SalesContent />
    </ProtectedRoute>
  );
}
