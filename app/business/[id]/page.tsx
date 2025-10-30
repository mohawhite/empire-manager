"use client"

import { useParams, useRouter } from 'next/navigation';
import { useEmpire } from '@/lib/empire-store';
import { ThemeToggle } from '@/components/theme-toggle';
import DeleteDialog from '@/components/delete-dialog';
import { ArrowLeft, Building2, Plus, Table as TableIcon, Trash2, LayoutGrid, ArrowUpRight, Crown, Pencil } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useState } from 'react';
import Link from 'next/link';

export default function BusinessPage() {
  const params = useParams();
  const router = useRouter();
  const businessId = params.id as string;
  const { empire, addTable, updateBusiness, deleteTable, deleteBusiness } = useEmpire();
  const [isAddTableOpen, setIsAddTableOpen] = useState(false);
  const [isEditBusinessOpen, setIsEditBusinessOpen] = useState(false);
  const [tableName, setTableName] = useState('');
  const [editBusinessName, setEditBusinessName] = useState('');
  const [isDeleteBusinessOpen, setIsDeleteBusinessOpen] = useState(false);
  const [tableToDelete, setTableToDelete] = useState<string | null>(null);

  const business = empire?.businesses.find(b => b.id === businessId);

  if (!business) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-background via-background to-muted/10">
        <div className="text-center space-y-6 p-8">
          <div className="h-24 w-24 mx-auto rounded-3xl bg-gradient-to-br from-destructive/20 to-destructive/10 flex items-center justify-center shadow-2xl shadow-destructive/10">
            <Building2 className="h-12 w-12 text-destructive" />
          </div>
          <div className="space-y-3">
            <h1 className="text-3xl font-black">Business introuvable</h1>
            <p className="text-sm text-muted-foreground font-medium">Ce business n'existe pas ou a été supprimé</p>
          </div>
          <Button asChild size="lg" className="shadow-2xl font-bold h-12">
            <Link href="/">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Retour à l'accueil
            </Link>
          </Button>
        </div>
      </div>
    );
  }

  const handleAddTable = () => {
    if (tableName) {
      addTable(businessId, tableName);
      setTableName('');
      setIsAddTableOpen(false);
    }
  };

  const handleDeleteBusiness = () => {
    deleteBusiness(businessId);
    setIsDeleteBusinessOpen(false);
    router.push('/');
  };

  const handleDeleteTable = (tableId: string) => {
    deleteTable(businessId, tableId);
    setTableToDelete(null);
  };

  const handleEditBusiness = () => {
    if (editBusinessName) {
      updateBusiness(businessId, { name: editBusinessName });
      setIsEditBusinessOpen(false);
    }
  };

  const openEditBusiness = () => {
    setEditBusinessName(business.name);
    setIsEditBusinessOpen(true);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-muted/10 pb-24">
      <header className="sticky top-0 z-50 border-b-2 border-border/50 bg-background/90 backdrop-blur-2xl supports-[backdrop-filter]:bg-background/80 shadow-xl">
        <div className="px-4 py-4">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0 flex-1">
              <Button variant="ghost" size="icon" className="h-12 w-12 flex-shrink-0 hover:bg-primary/10 hover:text-primary transition-colors rounded-xl" asChild>
                <Link href="/">
                  <ArrowLeft className="h-5 w-5" />
                </Link>
              </Button>
              <div className="relative h-12 w-12 rounded-xl bg-gradient-to-br from-primary/30 to-primary/10 flex items-center justify-center flex-shrink-0 ring-2 ring-primary/30 shadow-lg shadow-primary/10">
                <Building2 className="h-6 w-6 text-primary" />
              </div>
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h1 className="text-lg font-black truncate bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text">{business.name}</h1>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 hover:bg-primary/10 hover:text-primary transition-colors rounded-lg flex-shrink-0"
                    onClick={openEditBusiness}
                  >
                    <Pencil className="h-4 w-4" />
                  </Button>
                </div>
                {business.description && (
                  <p className="text-xs text-muted-foreground truncate font-semibold">{business.description}</p>
                )}
              </div>
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="px-4 py-8 pb-32 max-w-5xl mx-auto space-y-8 animate-in fade-in duration-700">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="text-3xl font-black flex items-center gap-3">
              <LayoutGrid className="h-7 w-7 text-primary" />
              Tableaux
            </h2>
            <p className="text-sm text-muted-foreground mt-2 font-semibold">
              {business.tables.length} {business.tables.length === 1 ? 'tableau actif' : 'tableaux actifs'}
            </p>
          </div>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setIsDeleteBusinessOpen(true)}
            className="h-11 border-2 border-destructive/40 text-destructive hover:bg-destructive/10 hover:border-destructive/60 font-bold shadow-lg"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Supprimer business
          </Button>
        </div>

        {business.tables.length === 0 ? (
          <Card className="p-16 text-center border-2 border-dashed border-primary/30 bg-gradient-to-br from-muted/40 to-transparent hover:border-primary/50 transition-all duration-300 rounded-3xl">
            <div className="h-28 w-28 mx-auto mb-7 rounded-3xl bg-gradient-to-br from-primary/25 to-primary/5 flex items-center justify-center shadow-2xl shadow-primary/10">
              <TableIcon className="h-14 w-14 text-primary" />
            </div>
            <h3 className="text-3xl font-black mb-4 bg-gradient-to-r from-foreground to-foreground/60 bg-clip-text">
              Créez votre premier tableau
            </h3>
            <p className="text-sm text-muted-foreground mb-10 max-w-md mx-auto leading-relaxed font-medium">
              Organisez vos données avec des tableaux personnalisés et des colonnes adaptées à vos besoins
            </p>
            <Button onClick={() => setIsAddTableOpen(true)} size="lg" className="h-14 px-10 shadow-2xl hover:shadow-primary/50 hover:scale-105 transition-all duration-300 font-black text-base rounded-xl">
              <Plus className="h-5 w-5 mr-2" />
              Créer un tableau
            </Button>
          </Card>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 animate-in slide-in-from-bottom-4 duration-500">
            {business.tables.map((table, index) => (
              <div key={table.id} style={{ animationDelay: `${index * 100}ms` }} className="animate-in fade-in slide-in-from-bottom-2 group">
                <Link href={`/business/${businessId}/table/${table.id}`}>
                  <Card className="cursor-pointer hover:shadow-2xl hover:shadow-primary/10 hover:border-primary/50 transition-all duration-300 h-full bg-gradient-to-br from-card to-card/50 border-2 border-primary/15 hover:-translate-y-2 rounded-2xl overflow-hidden">
                    <CardHeader className="pb-5">
                      <div className="flex items-start justify-between gap-4 mb-4">
                        <div className="h-14 w-14 rounded-2xl bg-gradient-to-br from-primary/25 to-primary/10 flex items-center justify-center flex-shrink-0 group-hover:from-primary/35 group-hover:to-primary/20 transition-all duration-300 ring-2 ring-primary/20 group-hover:ring-primary/40 shadow-lg shadow-primary/10">
                          <TableIcon className="h-7 w-7 text-primary" />
                        </div>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-10 w-10 flex-shrink-0 hover:bg-destructive/10 hover:text-destructive transition-colors rounded-xl opacity-0 group-hover:opacity-100"
                          onClick={(e) => {
                            e.preventDefault();
                            e.stopPropagation();
                            setTableToDelete(table.id);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                      <CardTitle className="text-xl font-black group-hover:text-primary transition-colors leading-tight">
                        {table.name}
                      </CardTitle>
                      <CardDescription className="text-sm flex items-center gap-4 mt-2.5 font-semibold">
                        <span className="flex items-center gap-2">
                          <div className="h-2 w-2 rounded-full bg-primary shadow-lg shadow-primary/50"></div>
                          <span className="font-black text-foreground">{table.rows.length}</span> ligne{table.rows.length > 1 ? 's' : ''}
                        </span>
                        <span className="flex items-center gap-2">
                          <div className="h-2 w-2 rounded-full bg-primary shadow-lg shadow-primary/50"></div>
                          <span className="font-black text-foreground">{table.columns.length}</span> colonne{table.columns.length > 1 ? 's' : ''}
                        </span>
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground font-semibold">Voir les détails</span>
                        <ArrowUpRight className="h-5 w-5 text-primary group-hover:translate-x-1 group-hover:-translate-y-1 transition-transform duration-300" />
                      </div>
                    </CardContent>
                  </Card>
                </Link>
              </div>
            ))}
          </div>
        )}
      </main>

      {business.tables.length > 0 && (
        <div className="fixed bottom-8 right-8 z-40 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <Button
            size="lg"
            className="h-16 w-16 rounded-2xl shadow-2xl hover:shadow-primary/50 hover:scale-110 active:scale-95 transition-all duration-300 bg-gradient-to-br from-primary to-primary/80"
            onClick={() => setIsAddTableOpen(true)}
          >
            <Plus className="h-8 w-8" />
          </Button>
        </div>
      )}

      <Dialog open={isAddTableOpen} onOpenChange={setIsAddTableOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl border-2">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black flex items-center gap-2.5">
              <TableIcon className="h-6 w-6 text-primary" />
              Créer un nouveau tableau
            </DialogTitle>
            <DialogDescription className="text-sm font-medium">
              Ajoutez un tableau pour organiser vos données
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-3">
              <Label htmlFor="table-name" className="text-sm font-black uppercase tracking-wide">Nom du tableau</Label>
              <Input
                id="table-name"
                value={tableName}
                onChange={(e) => setTableName(e.target.value)}
                placeholder="Ex: Clients, Produits, Ventes..."
                className="h-12 text-sm font-medium"
              />
            </div>
          </div>
          <DialogFooter className="flex-row gap-3 sm:gap-3">
            <Button variant="outline" onClick={() => setIsAddTableOpen(false)} className="flex-1 h-12 font-bold">
              Annuler
            </Button>
            <Button onClick={handleAddTable} className="flex-1 h-12 font-bold shadow-lg">Créer</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isEditBusinessOpen} onOpenChange={setIsEditBusinessOpen}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl border-2">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black flex items-center gap-2.5">
              <Pencil className="h-6 w-6 text-primary" />
              Modifier le nom du business
            </DialogTitle>
            <DialogDescription className="text-sm font-medium">
              Changez le nom de votre business
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-3">
              <Label htmlFor="edit-business-name" className="text-sm font-black uppercase tracking-wide">Nom du business</Label>
              <Input
                id="edit-business-name"
                value={editBusinessName}
                onChange={(e) => setEditBusinessName(e.target.value)}
                placeholder="Ex: Mon Business..."
                className="h-12 text-sm font-medium"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleEditBusiness();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter className="flex-row gap-3 sm:gap-3">
            <Button variant="outline" onClick={() => setIsEditBusinessOpen(false)} className="flex-1 h-12 font-bold">
              Annuler
            </Button>
            <Button onClick={handleEditBusiness} disabled={!editBusinessName} className="flex-1 h-12 font-bold shadow-lg">
              Modifier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteDialog
        open={isDeleteBusinessOpen}
        onOpenChange={setIsDeleteBusinessOpen}
        onConfirm={handleDeleteBusiness}
        title="Supprimer le business"
        description={`Êtes-vous sûr de vouloir supprimer "${business.name}" et tous ses tableaux ? Cette action est irréversible.`}
      />

      <DeleteDialog
        open={tableToDelete !== null}
        onOpenChange={(open) => !open && setTableToDelete(null)}
        onConfirm={() => tableToDelete && handleDeleteTable(tableToDelete)}
        title="Supprimer le tableau"
        description={`Êtes-vous sûr de vouloir supprimer ce tableau et toutes ses données ? Cette action est irréversible.`}
      />
    </div>
  );
}
