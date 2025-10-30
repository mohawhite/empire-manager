"use client"

import { ColumnConfig } from '@/types';
import { Input } from '@/components/ui/input';
import { Calendar } from '@/components/ui/calendar';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Button } from '@/components/ui/button';
import { CalendarIcon, X } from 'lucide-react';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { useState } from 'react';

interface CellEditorProps {
  column: ColumnConfig;
  value: any;
  onChange: (value: any) => void;
}

export default function CellEditor({ column, value, onChange }: CellEditorProps) {
  const [showOptions, setShowOptions] = useState(false);

  switch (column.type) {
    case 'text':
      return (
        <Input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="Saisir..."
          className="w-full h-10 text-sm font-medium border-primary/20 focus:border-primary/50 transition-colors"
        />
      );

    case 'phone':
      return (
        <Input
          type="tel"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="+33 6..."
          className="w-full h-10 text-sm font-medium border-primary/20 focus:border-primary/50 transition-colors"
        />
      );

    case 'number':
      if (column.numberFormat === 'euro') {
        return (
          <div className="flex items-center gap-2">
            <Input
              type="number"
              step="any"
              inputMode="decimal"
              value={value === null || value === undefined || value === 0 ? '' : value}
              onChange={(e) => {
                const inputValue = e.target.value;
                if (inputValue === '') {
                  onChange(0);
                  return;
                }
                const val = Number(inputValue);
                onChange(isNaN(val) ? 0 : val);
              }}
              placeholder="0.00"
              className="w-full h-10 text-sm font-medium border-primary/20 focus:border-primary/50 transition-colors"
            />
            <div className={cn(
              "flex-shrink-0 px-2 py-1 rounded-md text-xs font-bold flex items-center gap-1 shadow-sm",
              column.euroType === 'vente'
                ? 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border border-emerald-500/30'
                : 'bg-red-500/10 text-red-600 dark:text-red-400 border border-red-500/30'
            )}>
              <span>€</span>
              <span>{column.euroType === 'vente' ? '↑' : '↓'}</span>
            </div>
          </div>
        );
      }
      return (
        <Input
          type="number"
          step="any"
          inputMode="numeric"
          value={value === null || value === undefined || value === 0 ? '' : value}
          onChange={(e) => {
            const inputValue = e.target.value;
            if (inputValue === '') {
              onChange(0);
              return;
            }
            const val = Number(inputValue);
            onChange(isNaN(val) ? 0 : val);
          }}
          placeholder="0"
          className="w-full h-10 text-sm font-medium border-primary/20 focus:border-primary/50 transition-colors"
        />
      );

    case 'date':
      return (
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className={cn(
                'w-full justify-start text-left font-medium h-10 text-sm border-primary/20 hover:border-primary/50 transition-colors shadow-sm hover:shadow-md',
                !value && 'text-muted-foreground'
              )}
            >
              <CalendarIcon className="mr-2 h-4 w-4 flex-shrink-0 text-primary" />
              <span className="truncate">
                {value instanceof Date ? format(value, 'P', { locale: fr }) : 'Choisir'}
              </span>
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-auto p-0 border-2 shadow-xl" align="start">
            <Calendar
              mode="single"
              selected={value instanceof Date ? value : undefined}
              onSelect={(date) => onChange(date)}
              initialFocus
            />
          </PopoverContent>
        </Popover>
      );

    case 'multiselect':
      const selectedOptions = Array.isArray(value) ? value : [];
      const availableOptions = column.options || [];

      return (
        <Popover open={showOptions} onOpenChange={setShowOptions}>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
              className="w-full justify-start text-left font-medium h-auto min-h-10 py-2 text-sm border-primary/20 hover:border-primary/50 transition-colors shadow-sm hover:shadow-md"
            >
              {selectedOptions.length === 0 ? (
                <span className="text-muted-foreground text-xs font-medium">Sélectionner...</span>
              ) : (
                <div className="flex flex-wrap gap-1.5">
                  {selectedOptions.map((optionId, index) => {
                    const option = availableOptions.find(o => o.id === optionId);
                    return (
                      <Badge key={`${optionId}-${index}`} variant="secondary" className="gap-1.5 text-xs py-0.5 h-6 font-semibold hover:bg-secondary/80 transition-colors">
                        {option?.label || optionId}
                        <X
                          className="h-3 w-3 cursor-pointer hover:text-destructive transition-colors"
                          onClick={(e) => {
                            e.stopPropagation();
                            onChange(selectedOptions.filter((_, i) => i !== index));
                          }}
                        />
                      </Badge>
                    );
                  })}
                </div>
              )}
            </Button>
          </PopoverTrigger>
          <PopoverContent className="w-[280px] p-0 border-2 shadow-xl" align="start">
            <div className="p-4 space-y-2.5 max-h-[320px] overflow-y-auto">
              {availableOptions.length === 0 ? (
                <div className="text-center py-8">
                  <p className="text-xs text-muted-foreground font-medium">
                    Aucune option disponible
                  </p>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Ajoutez des options dans les paramètres
                  </p>
                </div>
              ) : (
                availableOptions.map((option) => (
                  <div key={option.id} className="flex items-center space-x-3 py-1.5 px-2 rounded-lg hover:bg-muted/50 transition-colors">
                    <Checkbox
                      id={`option-${option.id}`}
                      checked={selectedOptions.includes(option.id)}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          onChange([...selectedOptions, option.id]);
                        }
                      }}
                      className="h-4 w-4 border-primary/30"
                    />
                    <label
                      htmlFor={`option-${option.id}`}
                      className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                    >
                      {option.label}
                    </label>
                  </div>
                ))
              )}
            </div>
          </PopoverContent>
        </Popover>
      );

    default:
      return (
        <div className="text-muted-foreground text-sm font-medium py-2">
          Type non supporté
        </div>
      );
  }
}
