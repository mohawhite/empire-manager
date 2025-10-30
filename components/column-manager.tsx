"use client"

import { ColumnConfig, ColumnType, MultiSelectOption } from '@/types';
import { useEmpire } from '@/lib/empire-store';
import DeleteDialog from '@/components/delete-dialog';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Plus, Trash2, X, Sparkles, Pencil } from 'lucide-react';
import { useState } from 'react';
import { Badge } from '@/components/ui/badge';

interface ColumnManagerProps {
  businessId: string;
  tableId: string;
  columns: ColumnConfig[];
  onClose: () => void;
}

export default function ColumnManager({ businessId, tableId, columns, onClose }: ColumnManagerProps) {
  const { addColumn, updateColumn, deleteColumn } = useEmpire();
  const [newColumn, setNewColumn] = useState<Partial<ColumnConfig>>({
    name: '',
    type: 'text',
  });
  const [newOptionLabel, setNewOptionLabel] = useState('');
  const [columnToDelete, setColumnToDelete] = useState<{ id: string; name: string } | null>(null);
  const [columnToEdit, setColumnToEdit] = useState<{ id: string; name: string } | null>(null);
  const [editColumnName, setEditColumnName] = useState('');

  const handleAddColumn = () => {
    if (!newColumn.name || !newColumn.type) return;

    const column: ColumnConfig = {
      id: crypto.randomUUID(),
      name: newColumn.name,
      type: newColumn.type as ColumnType,
      numberFormat: newColumn.numberFormat,
      euroType: newColumn.euroType,
      options: newColumn.options || [],
    };

    addColumn(businessId, tableId, column);
    setNewColumn({ name: '', type: 'text' });
  };

  const handleDeleteColumn = () => {
    if (!columnToDelete) return;
    deleteColumn(businessId, tableId, columnToDelete.id);
    setColumnToDelete(null);
  };

  const handleAddOption = (columnId?: string) => {
    if (!newOptionLabel) return;

    const option: MultiSelectOption = {
      id: crypto.randomUUID(),
      label: newOptionLabel,
    };

    if (columnId) {
      const column = columns.find(c => c.id === columnId);
      if (column) {
        updateColumn(businessId, tableId, columnId, {
          options: [...(column.options || []), option]
        });
      }
    } else {
      setNewColumn(prev => ({
        ...prev,
        options: [...(prev.options || []), option]
      }));
    }

    setNewOptionLabel('');
  };

  const handleRemoveOption = (columnId: string | undefined, optionId: string) => {
    if (columnId) {
      const column = columns.find(c => c.id === columnId);
      if (column) {
        updateColumn(businessId, tableId, columnId, {
          options: column.options?.filter(o => o.id !== optionId)
        });
      }
    } else {
      setNewColumn(prev => ({
        ...prev,
        options: prev.options?.filter(o => o.id !== optionId)
      }));
    }
  };

  const handleEditColumn = () => {
    if (!columnToEdit || !editColumnName) return;
    updateColumn(businessId, tableId, columnToEdit.id, { name: editColumnName });
    setColumnToEdit(null);
    setEditColumnName('');
  };

  const openEditColumn = (columnId: string, columnName: string) => {
    setColumnToEdit({ id: columnId, name: columnName });
    setEditColumnName(columnName);
  };

  return (
    <>
      <div className="space-y-6">
        {columns.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center ring-2 ring-primary/20">
                <Sparkles className="h-4 w-4 text-primary" />
              </div>
              <h3 className="text-base font-black">Colonnes existantes</h3>
            </div>
            {columns.map((column, index) => (
              <Card key={column.id} style={{ animationDelay: `${index * 50}ms` }} className="border-2 border-primary/10 hover:border-primary/30 transition-all duration-300 bg-gradient-to-br from-card to-card/50 shadow-md hover:shadow-lg animate-in fade-in slide-in-from-left-2">
                <CardHeader className="pb-3 pt-4 px-4 bg-gradient-to-r from-muted/30 via-muted/10 to-transparent">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <CardTitle className="text-base font-black">{column.name}</CardTitle>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 hover:bg-primary/10 hover:text-primary transition-colors rounded-lg flex-shrink-0"
                          onClick={() => openEditColumn(column.id, column.name)}
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                      <CardDescription className="text-xs mt-1 flex items-center gap-1.5 font-medium">
                        <div className="h-1 w-1 rounded-full bg-primary"></div>
                        <span className="uppercase tracking-wide">{column.type}</span>
                        {column.type === 'number' && column.numberFormat === 'euro' && (
                          <span className="text-foreground font-bold">• {column.euroType}</span>
                        )}
                      </CardDescription>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-9 w-9 flex-shrink-0 hover:bg-destructive/10 hover:text-destructive transition-colors rounded-xl"
                      onClick={() => setColumnToDelete({ id: column.id, name: column.name })}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </CardHeader>
                {column.type === 'multiselect' && (
                  <CardContent className="px-4 pb-4">
                    <div className="space-y-3">
                      <Label className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Options</Label>
                      <div className="flex flex-wrap gap-2 p-3 rounded-lg bg-muted/30 border border-border/50 min-h-[48px]">
                        {column.options && column.options.length > 0 ? (
                          column.options.map((option) => (
                            <Badge key={option.id} variant="secondary" className="gap-1.5 text-xs h-7 px-2.5 font-semibold hover:bg-secondary/80 transition-colors">
                              {option.label}
                              <X
                                className="h-3.5 w-3.5 cursor-pointer hover:text-destructive transition-colors"
                                onClick={() => handleRemoveOption(column.id, option.id)}
                              />
                            </Badge>
                          ))
                        ) : (
                          <span className="text-xs text-muted-foreground">Aucune option</span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <Input
                          placeholder="Nouvelle option..."
                          value={newOptionLabel}
                          onChange={(e) => setNewOptionLabel(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter') {
                              e.preventDefault();
                              handleAddOption(column.id);
                            }
                          }}
                          className="h-10 text-sm"
                        />
                        <Button
                          size="sm"
                          onClick={() => handleAddOption(column.id)}
                          className="h-10 w-10 p-0 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300"
                        >
                          <Plus className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                )}
              </Card>
            ))}
          </div>
        )}

        <Separator className="bg-gradient-to-r from-transparent via-border to-transparent" />

        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <div className="h-7 w-7 rounded-lg bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center ring-2 ring-primary/20">
              <Plus className="h-4 w-4 text-primary" />
            </div>
            <h3 className="text-base font-black">Ajouter une colonne</h3>
          </div>
          <div className="grid gap-4">
            <div className="grid gap-2.5">
              <Label htmlFor="column-name" className="text-xs font-black uppercase tracking-wide text-muted-foreground">Nom de la colonne</Label>
              <Input
                id="column-name"
                value={newColumn.name}
                onChange={(e) => setNewColumn({ ...newColumn, name: e.target.value })}
                placeholder="Ex: Nom du client, Montant..."
                className="h-11 text-sm font-medium"
              />
            </div>

            <div className="grid gap-2.5">
              <Label htmlFor="column-type" className="text-xs font-black uppercase tracking-wide text-muted-foreground">Type de colonne</Label>
              <Select
                value={newColumn.type}
                onValueChange={(value: ColumnType) => setNewColumn({
                  ...newColumn,
                  type: value,
                  numberFormat: undefined,
                  euroType: undefined,
                  options: value === 'multiselect' ? [] : undefined
                })}
              >
                <SelectTrigger id="column-type" className="h-11 text-sm font-medium">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="text">Texte</SelectItem>
                  <SelectItem value="phone">Téléphone</SelectItem>
                  <SelectItem value="number">Numéro</SelectItem>
                  <SelectItem value="date">Date</SelectItem>
                  <SelectItem value="multiselect">Sélection multiple</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {newColumn.type === 'number' && (
              <>
                <div className="grid gap-2.5">
                  <Label htmlFor="number-format" className="text-xs font-black uppercase tracking-wide text-muted-foreground">Format du numéro</Label>
                  <Select
                    value={newColumn.numberFormat || 'number'}
                    onValueChange={(value: 'number' | 'euro') => setNewColumn({
                      ...newColumn,
                      numberFormat: value,
                      euroType: value === 'euro' ? 'vente' : undefined
                    })}
                  >
                    <SelectTrigger id="number-format" className="h-11 text-sm font-medium">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="number">Numéro</SelectItem>
                      <SelectItem value="euro">Euro (EUR)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                {newColumn.numberFormat === 'euro' && (
                  <div className="grid gap-2.5">
                    <Label htmlFor="euro-type" className="text-xs font-black uppercase tracking-wide text-muted-foreground">Type Euro</Label>
                    <Select
                      value={newColumn.euroType || 'vente'}
                      onValueChange={(value: 'vente' | 'achat') => setNewColumn({
                        ...newColumn,
                        euroType: value
                      })}
                    >
                      <SelectTrigger id="euro-type" className="h-11 text-sm font-medium">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="vente">Vente ↑ (ajoute)</SelectItem>
                        <SelectItem value="achat">Achat ↓ (retire)</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}
              </>
            )}

            {newColumn.type === 'multiselect' && (
              <div className="grid gap-2.5">
                <Label className="text-xs font-black uppercase tracking-wide text-muted-foreground">Options de sélection</Label>
                <div className="flex flex-wrap gap-2 p-3 rounded-lg bg-muted/30 border border-border/50 min-h-[48px]">
                  {newColumn.options && newColumn.options.length > 0 ? (
                    newColumn.options.map((option) => (
                      <Badge key={option.id} variant="secondary" className="gap-1.5 text-xs h-7 px-2.5 font-semibold hover:bg-secondary/80 transition-colors">
                        {option.label}
                        <X
                          className="h-3.5 w-3.5 cursor-pointer hover:text-destructive transition-colors"
                          onClick={() => handleRemoveOption(undefined, option.id)}
                        />
                      </Badge>
                    ))
                  ) : (
                    <span className="text-xs text-muted-foreground">Aucune option ajoutée</span>
                  )}
                </div>
                <div className="flex gap-2">
                  <Input
                    placeholder="Ajouter une option..."
                    value={newOptionLabel}
                    onChange={(e) => setNewOptionLabel(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        handleAddOption();
                      }
                    }}
                    className="h-10 text-sm font-medium"
                  />
                  <Button
                    size="sm"
                    onClick={() => handleAddOption()}
                    className="h-10 w-10 p-0 shadow-md hover:shadow-lg hover:scale-105 transition-all duration-300"
                  >
                    <Plus className="h-4 w-4" />
                  </Button>
                </div>
                <p className="text-[11px] text-muted-foreground font-medium">
                  Vous pouvez ajouter plusieurs fois la même option
                </p>
              </div>
            )}

            <Button
              onClick={handleAddColumn}
              disabled={!newColumn.name}
              className="w-full h-11 mt-2 shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300 font-bold bg-gradient-to-r from-primary to-primary/80"
            >
              <Plus className="h-4 w-4 mr-2" />
              Ajouter la colonne
            </Button>
          </div>
        </div>

        <Separator className="bg-gradient-to-r from-transparent via-border to-transparent" />

        <div className="flex justify-end">
          <Button onClick={onClose} className="w-full sm:w-auto h-11 font-semibold shadow-lg hover:shadow-xl transition-all duration-300">
            Fermer
          </Button>
        </div>
      </div>

      <Dialog open={columnToEdit !== null} onOpenChange={(open) => !open && setColumnToEdit(null)}>
        <DialogContent className="w-[calc(100%-2rem)] max-w-md rounded-2xl border-2">
          <DialogHeader>
            <DialogTitle className="text-2xl font-black flex items-center gap-2.5">
              <Pencil className="h-6 w-6 text-primary" />
              Modifier le nom de la colonne
            </DialogTitle>
            <DialogDescription className="text-sm font-medium">
              Changez le nom de votre colonne
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-2">
            <div className="grid gap-3">
              <Label htmlFor="edit-column-name" className="text-sm font-black uppercase tracking-wide">Nom de la colonne</Label>
              <Input
                id="edit-column-name"
                value={editColumnName}
                onChange={(e) => setEditColumnName(e.target.value)}
                placeholder="Ex: Nom du client, Montant..."
                className="h-11 text-sm font-medium"
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleEditColumn();
                  }
                }}
              />
            </div>
          </div>
          <DialogFooter className="flex-row gap-3 sm:gap-3">
            <Button variant="outline" onClick={() => setColumnToEdit(null)} className="flex-1 h-11 font-bold">
              Annuler
            </Button>
            <Button onClick={handleEditColumn} disabled={!editColumnName} className="flex-1 h-11 font-bold shadow-lg">
              Modifier
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <DeleteDialog
        open={columnToDelete !== null}
        onOpenChange={(open) => !open && setColumnToDelete(null)}
        onConfirm={handleDeleteColumn}
        title="Supprimer la colonne"
        description={`Êtes-vous sûr de vouloir supprimer la colonne "${columnToDelete?.name}" ? Toutes les données de cette colonne seront perdues. Cette action est irréversible.`}
      />
    </>
  );
}
