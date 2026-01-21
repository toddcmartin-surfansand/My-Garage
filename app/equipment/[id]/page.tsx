"use client";

import { useEffect, useState } from "react";
import { useRouter, useParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Plus, Wrench, DollarSign, Fuel, FileText, Calendar } from "lucide-react";
import { EQUIPMENT_CATEGORIES, MAINTENANCE_TYPES, EXPENSE_TYPES, formatCurrency, formatDate } from "@/lib/utils";

export default function EquipmentDetailPage() {
  const router = useRouter();
  const params = useParams();
  const equipmentId = params.id as string;

  const [equipment, setEquipment] = useState<any>(null);
  const [maintenance, setMaintenance] = useState<any[]>([]);
  const [expenses, setExpenses] = useState<any[]>([]);
  const [fuelRecords, setFuelRecords] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState("overview");
  const [showAddMaintenance, setShowAddMaintenance] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);
  const [showAddFuel, setShowAddFuel] = useState(false);
  const [yearFilter, setYearFilter] = useState(new Date().getFullYear().toString());

  const [maintenanceForm, setMaintenanceForm] = useState({
    type: "oil_change",
    description: "",
    date: new Date().toISOString().split('T')[0],
    mileage: "",
    hours: "",
    cost: "",
    vendor: "",
    notes: "",
  });

  const [expenseForm, setExpenseForm] = useState({
    type: "maintenance",
    description: "",
    amount: "",
    date: new Date().toISOString().split('T')[0],
    vendor: "",
    notes: "",
  });

  const [fuelForm, setFuelForm] = useState({
    date: new Date().toISOString().split('T')[0],
    gallons: "",
    costPerGallon: "",
    location: "",
    mileage: "",
    hours: "",
    notes: "",
  });

  useEffect(() => {
    fetchEquipment();
    fetchMaintenance();
    fetchExpenses();
    fetchFuel();
  }, [equipmentId]);

  const fetchEquipment = async () => {
    try {
      const res = await fetch(`/api/equipment`);
      const data = await res.json();
      const item = data.find((e: any) => e.id === equipmentId);
      setEquipment(item);
    } catch (error) {
      console.error("Failed to fetch equipment:", error);
    }
  };

  const fetchMaintenance = async () => {
    try {
      const res = await fetch(`/api/maintenance?equipmentId=${equipmentId}`);
      const data = await res.json();
      setMaintenance(data);
    } catch (error) {
      console.error("Failed to fetch maintenance:", error);
    }
  };

  const fetchExpenses = async () => {
    try {
      const res = await fetch(`/api/expenses?equipmentId=${equipmentId}&year=${yearFilter}`);
      const data = await res.json();
      setExpenses(data);
    } catch (error) {
      console.error("Failed to fetch expenses:", error);
    }
  };

  const fetchFuel = async () => {
    try {
      const res = await fetch(`/api/fuel?equipmentId=${equipmentId}`);
      const data = await res.json();
      setFuelRecords(data);
    } catch (error) {
      console.error("Failed to fetch fuel records:", error);
    }
  };

  const handleAddMaintenance = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/maintenance", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...maintenanceForm, equipmentId }),
      });
      if (res.ok) {
        setShowAddMaintenance(false);
        setMaintenanceForm({
          type: "oil_change",
          description: "",
          date: new Date().toISOString().split('T')[0],
          mileage: "",
          hours: "",
          cost: "",
          vendor: "",
          notes: "",
        });
        fetchMaintenance();
        fetchExpenses();
      }
    } catch (error) {
      console.error("Failed to add maintenance:", error);
    }
  };

  const handleAddExpense = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...expenseForm, equipmentId }),
      });
      if (res.ok) {
        setShowAddExpense(false);
        setExpenseForm({
          type: "maintenance",
          description: "",
          amount: "",
          date: new Date().toISOString().split('T')[0],
          vendor: "",
          notes: "",
        });
        fetchExpenses();
      }
    } catch (error) {
      console.error("Failed to add expense:", error);
    }
  };

  const handleAddFuel = async (e: React.FormEvent) => {
    e.preventDefault();
    const totalCost = parseFloat(fuelForm.gallons) * parseFloat(fuelForm.costPerGallon);
    try {
      const res = await fetch("/api/fuel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fuelForm,
          equipmentId,
          totalCost,
        }),
      });
      if (res.ok) {
        setShowAddFuel(false);
        setFuelForm({
          date: new Date().toISOString().split('T')[0],
          gallons: "",
          costPerGallon: "",
          location: "",
          mileage: "",
          hours: "",
          notes: "",
        });
        fetchFuel();
        fetchExpenses();
      }
    } catch (error) {
      console.error("Failed to add fuel record:", error);
    }
  };

  if (!equipment) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <p className="text-lg">Loading...</p>
      </div>
    );
  }

  const totalExpenses = expenses.reduce((sum, exp) => sum + parseFloat(exp.amount || 0), 0);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <Button variant="ghost" onClick={() => router.push("/dashboard")} className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex items-center space-x-3">
            <div className="bg-blue-600 p-3 rounded-lg">
              <Wrench className="w-8 h-8 text-white" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{equipment.name}</h1>
              <p className="text-gray-500">
                {EQUIPMENT_CATEGORIES[equipment.category as keyof typeof EQUIPMENT_CATEGORIES]}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Equipment Info Card */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Equipment Details</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {equipment.make && <div><p className="text-sm text-gray-500">Make</p><p className="font-semibold">{equipment.make}</p></div>}
              {equipment.model && <div><p className="text-sm text-gray-500">Model</p><p className="font-semibold">{equipment.model}</p></div>}
              {equipment.year && <div><p className="text-sm text-gray-500">Year</p><p className="font-semibold">{equipment.year}</p></div>}
              {equipment.serial_number && <div><p className="text-sm text-gray-500">Serial Number</p><p className="font-semibold">{equipment.serial_number}</p></div>}
              {equipment.vin && <div><p className="text-sm text-gray-500">VIN</p><p className="font-semibold">{equipment.vin}</p></div>}
              {equipment.current_hours && <div><p className="text-sm text-gray-500">Current Hours</p><p className="font-semibold">{equipment.current_hours}</p></div>}
              {equipment.current_mileage && <div><p className="text-sm text-gray-500">Current Mileage</p><p className="font-semibold">{equipment.current_mileage}</p></div>}
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <div className="flex gap-2 mb-6 border-b">
          <button
            onClick={() => setActiveTab("overview")}
            className={`px-4 py-2 font-medium ${activeTab === "overview" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"}`}
          >
            Overview
          </button>
          <button
            onClick={() => setActiveTab("maintenance")}
            className={`px-4 py-2 font-medium ${activeTab === "maintenance" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"}`}
          >
            Maintenance
          </button>
          <button
            onClick={() => setActiveTab("expenses")}
            className={`px-4 py-2 font-medium ${activeTab === "expenses" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"}`}
          >
            Expenses
          </button>
          <button
            onClick={() => setActiveTab("fuel")}
            className={`px-4 py-2 font-medium ${activeTab === "fuel" ? "border-b-2 border-blue-600 text-blue-600" : "text-gray-500"}`}
          >
            Fuel
          </button>
        </div>

        {/* Overview Tab */}
        {activeTab === "overview" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total Expenses ({yearFilter})</CardTitle>
                <DollarSign className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{formatCurrency(totalExpenses)}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Maintenance Records</CardTitle>
                <Wrench className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{maintenance.length}</div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Fuel Records</CardTitle>
                <Fuel className="h-4 w-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-bold">{fuelRecords.length}</div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Maintenance Tab */}
        {activeTab === "maintenance" && (
          <div>
            <div className="mb-4">
              <Button onClick={() => setShowAddMaintenance(!showAddMaintenance)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Maintenance Record
              </Button>
            </div>

            {showAddMaintenance && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Add Maintenance Record</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddMaintenance} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Type *</label>
                        <select
                          value={maintenanceForm.type}
                          onChange={(e) => setMaintenanceForm({ ...maintenanceForm, type: e.target.value })}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          required
                        >
                          {Object.entries(MAINTENANCE_TYPES).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-sm font-medium">Date *</label>
                        <Input
                          type="date"
                          value={maintenanceForm.date}
                          onChange={(e) => setMaintenanceForm({ ...maintenanceForm, date: e.target.value })}
                          required
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-sm font-medium">Description *</label>
                        <Input
                          value={maintenanceForm.description}
                          onChange={(e) => setMaintenanceForm({ ...maintenanceForm, description: e.target.value })}
                          required
                          placeholder="Describe the maintenance performed"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Hours</label>
                        <Input
                          type="number"
                          step="0.1"
                          value={maintenanceForm.hours}
                          onChange={(e) => setMaintenanceForm({ ...maintenanceForm, hours: e.target.value })}
                          placeholder="Operating hours at service"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Cost</label>
                        <Input
                          type="number"
                          step="0.01"
                          value={maintenanceForm.cost}
                          onChange={(e) => setMaintenanceForm({ ...maintenanceForm, cost: e.target.value })}
                          placeholder="Service cost"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Vendor</label>
                        <Input
                          value={maintenanceForm.vendor}
                          onChange={(e) => setMaintenanceForm({ ...maintenanceForm, vendor: e.target.value })}
                          placeholder="Service provider"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit">Add Record</Button>
                      <Button type="button" variant="outline" onClick={() => setShowAddMaintenance(false)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            <div className="space-y-4">
              {maintenance.map((record) => (
                <Card key={record.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">
                          {MAINTENANCE_TYPES[record.type as keyof typeof MAINTENANCE_TYPES]}
                        </CardTitle>
                        <CardDescription>{formatDate(record.date)}</CardDescription>
                      </div>
                      {record.cost && (
                        <div className="text-right">
                          <p className="text-lg font-bold">{formatCurrency(parseFloat(record.cost))}</p>
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="mb-2">{record.description}</p>
                    <div className="grid grid-cols-2 gap-2 text-sm text-gray-600">
                      {record.hours && <p>Hours: {record.hours}</p>}
                      {record.vendor && <p>Vendor: {record.vendor}</p>}
                    </div>
                  </CardContent>
                </Card>
              ))}
              {maintenance.length === 0 && (
                <Card>
                  <CardContent className="text-center py-8 text-gray-500">
                    No maintenance records yet
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Expenses Tab */}
        {activeTab === "expenses" && (
          <div>
            <div className="mb-4 flex gap-4">
              <Button onClick={() => setShowAddExpense(!showAddExpense)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Expense
              </Button>
              <select
                value={yearFilter}
                onChange={(e) => { setYearFilter(e.target.value); fetchExpenses(); }}
                className="flex h-10 rounded-md border border-input bg-background px-3 py-2 text-sm"
              >
                {[2024, 2025, 2026].map(year => (
                  <option key={year} value={year}>{year}</option>
                ))}
              </select>
              <div className="ml-auto">
                <Card>
                  <CardContent className="py-2 px-4">
                    <p className="text-sm text-gray-500">Total ({yearFilter})</p>
                    <p className="text-2xl font-bold">{formatCurrency(totalExpenses)}</p>
                  </CardContent>
                </Card>
              </div>
            </div>

            {showAddExpense && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Add Expense</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddExpense} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Type *</label>
                        <select
                          value={expenseForm.type}
                          onChange={(e) => setExpenseForm({ ...expenseForm, type: e.target.value })}
                          className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                          required
                        >
                          {Object.entries(EXPENSE_TYPES).map(([key, label]) => (
                            <option key={key} value={key}>{label}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="text-sm font-medium">Date *</label>
                        <Input
                          type="date"
                          value={expenseForm.date}
                          onChange={(e) => setExpenseForm({ ...expenseForm, date: e.target.value })}
                          required
                        />
                      </div>
                      <div className="md:col-span-2">
                        <label className="text-sm font-medium">Description *</label>
                        <Input
                          value={expenseForm.description}
                          onChange={(e) => setExpenseForm({ ...expenseForm, description: e.target.value })}
                          required
                          placeholder="Expense description"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Amount *</label>
                        <Input
                          type="number"
                          step="0.01"
                          value={expenseForm.amount}
                          onChange={(e) => setExpenseForm({ ...expenseForm, amount: e.target.value })}
                          required
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Vendor</label>
                        <Input
                          value={expenseForm.vendor}
                          onChange={(e) => setExpenseForm({ ...expenseForm, vendor: e.target.value })}
                          placeholder="Vendor name"
                        />
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button type="submit">Add Expense</Button>
                      <Button type="button" variant="outline" onClick={() => setShowAddExpense(false)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            <div className="space-y-4">
              {expenses.map((expense) => (
                <Card key={expense.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{expense.description}</CardTitle>
                        <CardDescription>
                          {EXPENSE_TYPES[expense.type as keyof typeof EXPENSE_TYPES]} • {formatDate(expense.date)}
                        </CardDescription>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">{formatCurrency(parseFloat(expense.amount))}</p>
                      </div>
                    </div>
                  </CardHeader>
                  {expense.vendor && (
                    <CardContent>
                      <p className="text-sm text-gray-600">Vendor: {expense.vendor}</p>
                    </CardContent>
                  )}
                </Card>
              ))}
              {expenses.length === 0 && (
                <Card>
                  <CardContent className="text-center py-8 text-gray-500">
                    No expenses for {yearFilter}
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}

        {/* Fuel Tab */}
        {activeTab === "fuel" && (
          <div>
            <div className="mb-4">
              <Button onClick={() => setShowAddFuel(!showAddFuel)}>
                <Plus className="w-4 h-4 mr-2" />
                Add Fuel Record
              </Button>
            </div>

            {showAddFuel && (
              <Card className="mb-6">
                <CardHeader>
                  <CardTitle>Add Fuel Record</CardTitle>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddFuel} className="space-y-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="text-sm font-medium">Date *</label>
                        <Input
                          type="date"
                          value={fuelForm.date}
                          onChange={(e) => setFuelForm({ ...fuelForm, date: e.target.value })}
                          required
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Gallons *</label>
                        <Input
                          type="number"
                          step="0.01"
                          value={fuelForm.gallons}
                          onChange={(e) => setFuelForm({ ...fuelForm, gallons: e.target.value })}
                          required
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Cost per Gallon *</label>
                        <Input
                          type="number"
                          step="0.01"
                          value={fuelForm.costPerGallon}
                          onChange={(e) => setFuelForm({ ...fuelForm, costPerGallon: e.target.value })}
                          required
                          placeholder="0.00"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Location</label>
                        <Input
                          value={fuelForm.location}
                          onChange={(e) => setFuelForm({ ...fuelForm, location: e.target.value })}
                          placeholder="Gas station or location"
                        />
                      </div>
                      <div>
                        <label className="text-sm font-medium">Hours</label>
                        <Input
                          type="number"
                          step="0.1"
                          value={fuelForm.hours}
                          onChange={(e) => setFuelForm({ ...fuelForm, hours: e.target.value })}
                          placeholder="Operating hours"
                        />
                      </div>
                    </div>
                    {fuelForm.gallons && fuelForm.costPerGallon && (
                      <p className="text-sm">
                        Total Cost: {formatCurrency(parseFloat(fuelForm.gallons) * parseFloat(fuelForm.costPerGallon))}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <Button type="submit">Add Record</Button>
                      <Button type="button" variant="outline" onClick={() => setShowAddFuel(false)}>
                        Cancel
                      </Button>
                    </div>
                  </form>
                </CardContent>
              </Card>
            )}

            <div className="space-y-4">
              {fuelRecords.map((record) => (
                <Card key={record.id}>
                  <CardHeader>
                    <div className="flex justify-between items-start">
                      <div>
                        <CardTitle className="text-lg">{record.gallons} gallons</CardTitle>
                        <CardDescription>{formatDate(record.date)}</CardDescription>
                      </div>
                      <div className="text-right">
                        <p className="text-lg font-bold">{formatCurrency(parseFloat(record.total_cost))}</p>
                        <p className="text-sm text-gray-500">{formatCurrency(parseFloat(record.cost_per_gallon))}/gal</p>
                      </div>
                    </div>
                  </CardHeader>
                  {record.location && (
                    <CardContent>
                      <p className="text-sm text-gray-600">Location: {record.location}</p>
                      {record.hours && <p className="text-sm text-gray-600">Hours: {record.hours}</p>}
                    </CardContent>
                  )}
                </Card>
              ))}
              {fuelRecords.length === 0 && (
                <Card>
                  <CardContent className="text-center py-8 text-gray-500">
                    No fuel records yet
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
