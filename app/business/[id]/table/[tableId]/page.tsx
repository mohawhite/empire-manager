"use client"

import { useParams, useRouter } from 'next/navigation';
import { useEmpire } from '@/lib/empire-store';
import { ThemeToggle } from '@/components/theme-toggle';
import DeleteDialog from '@/components/delete-dialog';
import { ArrowLeft, Table as TableIcon, Plus, Trash2, Settings2, Layers, TrendingUp, Euro, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { useState, useMemo } from 'react';
import Link from 'next/link';
import CellEditor from '@/components/cell-editor';
import ColumnManager from '@/components/column-manager';

export default function TablePage() {
  const params = useParams();
  const router = useRouter();
  const businessId = params.id as string;
  const tableId = params.tableId as string;
  const { empire, addRow, updateRow, updateTable, deleteRow } = useEmpire();
  const [isColumnManagerOpen, setIsColumnManagerOpen] = useState(false);
  const [isEditTableOpen, setIsEditTableOpen] = useState(false);
  const [editTableName, setEditTableName] = useState('');
  const [rowToDelete, setRowToDelete] = useState<string | null>(null);

  const business = empire?.businesses.find(b => b.id === businessId);
  const table = business?.tables.find(t => t.id === tableId);

  const tableStats = useMemo(() => {
    if (!table) return { totalVentes: 0, totalAchats: 0, balance: 0 };

    let totalVentes = 0;
    let totalAchats = 0;

    table.rows.forEach(row => {
      table.columns.forEach(column => {
        if (column.type === 'number' && column.numberFormat === 'euro') {
          const cell = row.cells.find(c => c.columnId === column.id);
          const value = typeof cell?.value === 'number' ? cell.value : 0;

          if (column.euroType === 'vente') {
            totalVentes += value;
          } else if (column.euroType === 'achat') {
            totalAchats += value;
          }
        }
      });
    });

    return {
      totalVentes,
      totalAchats,
      balance: totalVentes - totalAchats
    };
  }, [table]);

  if (!business || !table) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-muted/10">
        <div className="text-center space-y-6 p-8">
          <div className="h-24 w-24 mx-auto rounded-3xl bg-gradient-to-br from-destructive/20 to-destructive/10 flex items-center justify-center shadow-2xl shadow-destructive/10">
            <TableIcon className="h-12 w-12 text-destructive" />
          </div>
          <div className="space-y-3">
            <h1 className="text-3xl font-black">Tableau introuvable</h1>
            <p className="text-sm text-muted-foreground font-medium">Ce tableau n'existe pas ou a été supprimé</p>
          </div>
          <Button asChild size="lg" className="shadow-2xl font-bold h-12">
            <Link href={`/business/${businessId}`}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour aux tableaux
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const handleAddRow = () => {
    addRow(businessId, tableId);
  };

  const handleDeleteRow = (rowId: string) => {
    deleteRow(businessId, tableId, rowId);
    setRowToDelete(null);
  };

  const handleCellChange = (rowId: string, columnId: string, value: any) => {
    const row = table.rows.find(r => r.id === rowId);
    if (!row) return;

    const updatedCells = row.cells.map(cell =>
      cell.columnId === columnId ? { ...cell, value } : cell
    );

    if (!updatedCells.find(c => c.columnId === columnId)) {
      updatedCells.push({ columnId, value });
    }

    updateRow(businessId, tableId, rowId, updatedCells);
  };

  const handleEditTable = () => {
    if (editTableName) {
      updateTable(businessId, tableId, { name: editTableName });
      setIsEditTableOpen(false);
    }
  };

  const openEditTable = () => {
    setEditTableName(table.name);
    setIsEditTableOpen(true);
  };

  const hasEuroColumns = table.columns.some(col => col.type === 'number' && col.numberFormat === 'euro');

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/10 pb-24">
      <header className="sticky top-0 z-50 border-b-2 border-border/50 bg-background/90 backdrop-blur-2xl supports-[backdrop-filter]:bg-background/80 shadow-xl">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <Button variant="ghost" size="icon" className="h-12 w-12 flex-shrink-0 hover:bg-primary/10 hover:text-primary transition-colors rounded-xl" asChild>
                <Link href={`/business/${businessId}`}>
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
              <div className="relative h-12 w-12 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center flex-shrink-0 ring-2 ring-primary/30 shadow-lg shadow-primary/10">
                <TableIcon className="h-6 w-6 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-black truncate bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text">{table.name}</h1>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 hover:bg-primary/10 hover:text-primary transition-colors rounded-lg flex-shrink-0"
                    onClick={openEditTable}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-xs text-muted-foreground truncate font-semibold">{business.name}</p>
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="px-4 py-8 pb-32 max-w-7xl mx-auto space-y-6 animate-in fade-in duration-700">
        {hasEuroColumns && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            <Card className="border-2 border-emerald-500/30 bg-gradient-to-br from-emerald-500/15 via-emerald-500/5 to-transparent hover:border-emerald-500/50 transition-all duration-300 shadow-xl hover:shadow-2xl overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-emerald-500/25 to-transparent rounded-full blur-3xl -mr-20 -mt-20 group-hover:from-emerald-500/35 transition-all duration-500"></div>
              <CardContent className="p-6 relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-emerald-500/30 to-emerald-500/15 flex items-center justify-center ring-2 ring-emerald-500/40 shadow-lg shadow-emerald-500/10">
                    <TrendingUp className="h-6 w-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <span className="text-xs font-black text-muted-foreground uppercase tracking-wider">Ventes</span>
                </div>
                <p className="text-4xl font-black text-emerald-600 dark:text-emerald-400 flex items-baseline gap-2">
                  {tableStats.totalVentes.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  <span className="text-xl">€</span>
                </p>
              </CardContent>
            </Card>

            <Card className="border-2 border-red-500/30 bg-gradient-to-br from-red-500/15 via-red-500/5 to-transparent hover:border-red-500/50 transition-all duration-300 shadow-xl hover:shadow-2xl overflow-hidden relative group">
              <div className="absolute top-0 right-0 w-40 h-40 bg-gradient-to-br from-red-500/25 to-transparent rounded-full blur-3xl -mr-20 -mt-20 group-hover:from-red-500/35 transition-all duration-500"></div>
              <CardContent className="p-6 relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-red-500/30 to-red-500/15 flex items-center justify-center ring-2 ring-red-500/40 shadow-lg shadow-red-500/10">
                    <TrendingUp className="h-6 w-6 text-red-600 dark:text-red-400 rotate-180" />
                  </div>
                  <span className="text-xs font-black text-muted-foreground uppercase tracking-wider">Achats</span>
                </div>
                <p className="text-4xl font-black text-red-600 dark:text-red-400 flex items-baseline gap-2">
                  {tableStats.totalAchats.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  <span className="text-xl">€</span>
                </p>
              </CardContent>
            </Card>

            <Card className={`border-2 transition-all duration-300 shadow-xl hover:shadow-2xl overflow-hidden relative group ${
              tableStats.balance >= 0
                ? 'border-primary/30 bg-gradient-to-br from-primary/15 via-primary/5 to-transparent hover:border-primary/50'
                : 'border-orange-500/30 bg-gradient-to-br from-orange-500/15 via-orange-500/5 to-transparent hover:border-orange-500/50'
            }`}>
              <div className={`absolute top-0 right-0 w-40 h-40 rounded-full blur-3xl -mr-20 -mt-20 transition-all duration-500 ${
                tableStats.balance >= 0
                  ? 'bg-gradient-to-br from-primary/25 to-transparent group-hover:from-primary/35'
                  : 'bg-gradient-to-br from-orange-500/25 to-transparent group-hover:from-orange-500/35'
              }`}></div>
              <CardContent className="p-6 relative z-10">
                <div className="flex items-center gap-3 mb-4">
                  <div className={`h-12 w-12 rounded-xl flex items-center justify-center ring-2 shadow-lg ${
                    tableStats.balance >= 0
                      ? 'bg-gradient-to-br from-primary/30 to-primary/15 ring-primary/40 shadow-primary/10'
                      : 'bg-gradient-to-br from-orange-500/30 to-orange-500/15 ring-orange-500/40 shadow-orange-500/10'
                  }`}>
                    <Euro className={`h-6 w-6 ${tableStats.balance >= 0 ? 'text-primary' : 'text-orange-600 dark:text-orange-400'}`} />
                  </div>
                  <span className="text-xs font-black text-muted-foreground uppercase tracking-wider">Balance</span>
                </div>
                <p className={`text-4xl font-black flex items-baseline gap-2 ${
                  tableStats.balance >= 0
                    ? 'text-primary'
                    : 'text-orange-600 dark:text-orange-400'
                }`}>
                  {tableStats.balance.toLocaleString('fr-FR', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  <span className="text-xl">€</span>
                </p>
              </CardContent>
            </Card>
          </div>
        )}

        <div className="flex gap-3 flex-wrap">
          <Button
            onClick={handleAddRow}
            size="sm"
            className="h-12 flex-1 sm:flex-none shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 font-bold bg-gradient-to-r from-primary to-primary/80 rounded-xl"
          >
            <Plus className="h-4 w-4 mr-2" />
            Ajouter une ligne
          </Button>
          <Dialog open={isColumnManagerOpen} onOpenChange={setIsColumnManagerOpen}>
            <DialogTrigger asChild>
              <Button
                variant="outline"
                size="sm"
                className="h-12 flex-1 sm:flex-none hover:bg-primary/10 hover:text-primary hover:border-primary/60 transition-all duration-300 font-bold border-2 rounded-xl"
              >
                <Settings2 className="h-4 w-4 mr-2" />
                Gérer colonnes
              </Button>
            </DialogTrigger>
            <DialogContent className="w-[calc(100%-2rem)] max-w-4xl max-h-[88vh] overflow-y-auto rounded-2xl border-2">
              <DialogHeader>
                <DialogTitle className="text-2xl font-black flex items-center gap-3">
                  <Settings2 className="h-6 w-6 text-primary" />
                  Gérer les colonnes
                </DialogTitle>
                <DialogDescription className="text-sm font-medium">
                  Personnalisez vos colonnes pour organiser vos données efficacement
                </DialogDescription>
              </DialogHeader>
              <ColumnManager
                businessId={businessId}
                tableId={tableId}
                columns={table.columns}
                onClose={() => setIsColumnManagerOpen(false)}
              />
            </DialogContent>
          </Dialog>
        </div>

        {table.columns.length === 0 ? (
          <div className="text-center py-20 border-2 border-dashed border-primary/30 rounded-3xl bg-gradient-to-br from-muted/40 to-transparent hover:border-primary/50 transition-colors duration-300">
            <div className="h-24 w-24 mx-auto mb-6 rounded-3xl bg-gradient-to-br from-primary/25 to-primary/5 flex items-center justify-center shadow-2xl shadow-primary/10">
              <Settings2 className="h-12 w-12 text-primary" />
            </div>
            <p className="text-xl font-black mb-3">Définissez vos colonnes</p>
            <p className="text-sm text-muted-foreground mb-8 max-w-xs mx-auto leading-relaxed font-medium">
              Commencez par créer des colonnes pour structurer vos données
            </p>
            <Button variant="outline" onClick={() => setIsColumnManagerOpen(true)} className="shadow-xl font-bold hover:scale-105 transition-transform h-12 rounded-xl">
              <Plus className="h-4 w-4 mr-2" />
              Créer des colonnes
            </Button>
          </div>
        ) : (
          <div className="border-2 border-primary/20 rounded-3xl overflow-hidden shadow-2xl bg-gradient-to-br from-card to-card/50">
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow className="bg-gradient-to-r from-muted/70 via-muted/50 to-muted/30 hover:from-muted/80 hover:via-muted/60 hover:to-muted/40 border-b-2">
                    {table.columns.map((column) => (
                      <TableHead key={column.id} className="min-w-[200px] px-5 py-5">
                        <div className="flex flex-col gap-2">
                          <span className="font-black text-sm">{column.name}</span>
                          <div className="flex items-center gap-2">
                            <div className="h-1.5 w-1.5 rounded-full bg-primary shadow-lg shadow-primary/50"></div>
                            <span className="text-[10px] text-muted-foreground font-black uppercase tracking-wider">
                              {column.type}
                              {column.type === 'number' && column.numberFormat === 'euro' && ` • ${column.euroType}`}
                            </span>
                          </div>
                        </div>
                      </TableHead>
                    ))}
                    <TableHead className="w-[70px] px-2"></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {table.rows.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={table.columns.length + 1} className="text-center py-20 bg-muted/10">
                        <div className="flex flex-col items-center gap-4">
                          <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-primary/25 to-primary/5 flex items-center justify-center shadow-xl shadow-primary/5">
                            <Layers className="h-8 w-8 text-primary" />
                          </div>
                          <div>
                            <p className="text-base font-black mb-2">Aucune donnée</p>
                            <p className="text-xs text-muted-foreground font-medium">Cliquez sur "Ajouter une ligne" pour commencer</p>
                          </div>
                        </div>
                      </TableCell>
                    </TableRow>
                  ) : (
                    table.rows.map((row, index) => (
                      <TableRow key={row.id} className="hover:bg-primary/5 transition-colors duration-200 border-b border-border/50">
                        {table.columns.map((column) => {
                          const cell = row.cells.find(c => c.columnId === column.id);
                          return (
                            <TableCell key={column.id} className="px-5 py-4">
                              <CellEditor
                                column={column}
                                value={cell?.value || null}
                                onChange={(value) => handleCellChange(row.id, column.id, value)}
                              />
                            </TableCell>
                          );
                        })}
                        <TableCell className="px-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-11 w-11 hover:bg-destructive/10 hover:text-destructive transition-colors rounded-xl"
                            onClick={() => setRowToDelete(row.id)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </div>
          </div>
        )}
      </main>

      <Dialog open={isEditTableOpen} onOpenChange={setIsEditTableOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl border-2">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black flex items-center gap-2.5">
              <Pencil className="h-6 w-6 text-primary" />
              Modifier le nom du tableau
            </DialogTitle>
            <DialogDescription className="text-sm font-medium">
              Changez le nom de votre tableau
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-3">
              <Label htmlFor="edit-table-name" className="text-sm font-black uppercase tracking-wide">Nom du tableau</Label>
              <Input
                id="edit-table-name"
                value={editTableName}
                onChange={(e) => setEditTableName(e.target.value)}
                placeholder="Ex: Clients, Produits..."
                className="h-12 text-sm font-medium"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleEditTable();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter className="flex-row gap-3 sm:gap-3">
            <Button variant="outline" onClick={() => setIsEditTableOpen(false)} className="flex-1 h-12 font-bold">
              Annuler
            </Button>
            <Button onClick={handleEditTable} disabled={!editTableName} className="flex-1 h-12 font-bold shadow-lg">
              Modifier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteDialog
        open={rowToDelete !== null}
        onOpenChange={(open) => !open && setRowToDelete(null)}
        onConfirm={() => rowToDelete && handleDeleteRow(rowToDelete)}
        title="Supprimer la ligne"
        description="Êtes-vous sûr de vouloir supprimer cette ligne ? Cette action est irréversible."
      />
    </div>
  );
}
