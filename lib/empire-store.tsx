"use client"

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { Empire, Business, BusinessTable, TableRow, ColumnConfig, CellData } from '@/types';

interface EmpireContextType {
  empire: Empire | null;
  isLoading: boolean;
  initializeEmpire: (name: string, initialCapital: number) => void;
  updateEmpire: (updates: Partial<Omit<Empire, 'id' | 'businesses' | 'createdAt'>>) => void;
  addBusiness: (name: string, description?: string) => string;
  updateBusiness: (businessId: string, updates: Partial<Business>) => void;
  deleteBusiness: (businessId: string) => void;
  addTable: (businessId: string, tableName: string) => string;
  updateTable: (businessId: string, tableId: string, updates: Partial<BusinessTable>) => void;
  deleteTable: (businessId: string, tableId: string) => void;
  addColumn: (businessId: string, tableId: string, column: ColumnConfig) => void;
  updateColumn: (businessId: string, tableId: string, columnId: string, updates: Partial<ColumnConfig>) => void;
  deleteColumn: (businessId: string, tableId: string, columnId: string) => void;
  addRow: (businessId: string, tableId: string) => string;
  updateRow: (businessId: string, tableId: string, rowId: string, cells: CellData[]) => void;
  deleteRow: (businessId: string, tableId: string, rowId: string) => void;
  calculateCapital: () => number;
}

const EmpireContext = createContext<EmpireContextType | undefined>(undefined);

const STORAGE_KEY = 'empire-manager-data';

export function EmpireProvider({ children }: { children: React.ReactNode }) {
  const [empire, setEmpire] = useState<Empire | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed && parsed.id && Array.isArray(parsed.businesses)) {
          const empire: Empire = {
            ...parsed,
            createdAt: new Date(parsed.createdAt),
            updatedAt: new Date(parsed.updatedAt),
            businesses: parsed.businesses.map((b: any) => ({
              ...b,
              createdAt: new Date(b.createdAt),
              updatedAt: new Date(b.updatedAt),
              tables: Array.isArray(b.tables) ? b.tables.map((t: any) => ({
                ...t,
                createdAt: new Date(t.createdAt),
                updatedAt: new Date(t.updatedAt),
                rows: Array.isArray(t.rows) ? t.rows.map((r: any) => ({
                  ...r,
                  createdAt: new Date(r.createdAt),
                  updatedAt: new Date(r.updatedAt),
                  cells: Array.isArray(r.cells) ? r.cells.map((c: any) => {
                    let value = c.value;
                    if (value && typeof value === 'string' && value.match(/^\d{4}-\d{2}-\d{2}T/)) {
                      value = new Date(value);
                    } else if (typeof value === 'string' && !isNaN(Number(value))) {
                      value = Number(value);
                    }
                    return {
                      ...c,
                      value
                    };
                  }) : []
                })) : []
              })) : []
            }))
          };
          setEmpire(empire);
        }
      }
    } catch (error) {
      console.error('Error loading empire data:', error);
      localStorage.removeItem(STORAGE_KEY);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (empire && !isLoading) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(empire));
    }
  }, [empire, isLoading]);

  const initializeEmpire = useCallback((name: string, initialCapital: number) => {
    const newEmpire: Empire = {
      id: crypto.randomUUID(),
      name,
      initialCapital,
      currentCapital: initialCapital,
      businesses: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };
    setEmpire(newEmpire);
  }, []);

  const updateEmpire = useCallback((updates: Partial<Omit<Empire, 'id' | 'businesses' | 'createdAt'>>) => {
    setEmpire(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        ...updates,
        updatedAt: new Date()
      };
    });
  }, []);

  const calculateCapitalFromEmpire = (empireData: Empire): number => {
    let total = empireData.initialCapital;

    empireData.businesses.forEach(business => {
      business.tables.forEach(table => {
        table.rows.forEach(row => {
          row.cells.forEach(cell => {
            const column = table.columns.find(c => c.id === cell.columnId);
            if (column?.type === 'number' && column.numberFormat === 'euro') {
              const numValue = typeof cell.value === 'number' ? cell.value : (typeof cell.value === 'string' ? parseFloat(cell.value) : 0);
              if (!isNaN(numValue)) {
                if (column.euroType === 'vente') {
                  total += numValue;
                } else if (column.euroType === 'achat') {
                  total -= numValue;
                }
              }
            }
          });
        });
      });
    });

    return total;
  };

  const calculateCapital = useCallback((): number => {
    if (!empire) return 0;
    return calculateCapitalFromEmpire(empire);
  }, [empire]);

  const addBusiness = useCallback((name: string, description?: string): string => {
    const businessId = crypto.randomUUID();
    const newBusiness: Business = {
      id: businessId,
      name,
      description,
      tables: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    setEmpire(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        businesses: [...prev.businesses, newBusiness],
        updatedAt: new Date()
      };
    });

    return businessId;
  }, []);

  const updateBusiness = useCallback((businessId: string, updates: Partial<Business>) => {
    setEmpire(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        businesses: prev.businesses.map(b =>
          b.id === businessId ? { ...b, ...updates, updatedAt: new Date() } : b
        ),
        updatedAt: new Date()
      };
    });
  }, []);

  const deleteBusiness = useCallback((businessId: string) => {
    setEmpire(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        businesses: prev.businesses.filter(b => b.id !== businessId),
        updatedAt: new Date()
      };
    });
  }, []);

  const addTable = useCallback((businessId: string, tableName: string): string => {
    const tableId = crypto.randomUUID();
    const newTable: BusinessTable = {
      id: tableId,
      name: tableName,
      columns: [],
      rows: [],
      createdAt: new Date(),
      updatedAt: new Date()
    };

    setEmpire(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        businesses: prev.businesses.map(b =>
          b.id === businessId
            ? { ...b, tables: [...b.tables, newTable], updatedAt: new Date() }
            : b
        ),
        updatedAt: new Date()
      };
    });

    return tableId;
  }, []);

  const updateTable = useCallback((businessId: string, tableId: string, updates: Partial<BusinessTable>) => {
    setEmpire(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        businesses: prev.businesses.map(b =>
          b.id === businessId
            ? {
                ...b,
                tables: b.tables.map(t =>
                  t.id === tableId ? { ...t, ...updates, updatedAt: new Date() } : t
                ),
                updatedAt: new Date()
              }
            : b
        ),
        updatedAt: new Date()
      };
    });
  }, []);

  const deleteTable = useCallback((businessId: string, tableId: string) => {
    setEmpire(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        businesses: prev.businesses.map(b =>
          b.id === businessId
            ? {
                ...b,
                tables: b.tables.filter(t => t.id !== tableId),
                updatedAt: new Date()
              }
            : b
        ),
        updatedAt: new Date()
      };
    });
  }, []);

  const addColumn = useCallback((businessId: string, tableId: string, column: ColumnConfig) => {
    setEmpire(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        businesses: prev.businesses.map(b =>
          b.id === businessId
            ? {
                ...b,
                tables: b.tables.map(t =>
                  t.id === tableId
                    ? { ...t, columns: [...t.columns, column], updatedAt: new Date() }
                    : t
                ),
                updatedAt: new Date()
              }
            : b
        ),
        updatedAt: new Date()
      };
    });
  }, []);

  const updateColumn = useCallback((businessId: string, tableId: string, columnId: string, updates: Partial<ColumnConfig>) => {
    setEmpire(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        businesses: prev.businesses.map(b =>
          b.id === businessId
            ? {
                ...b,
                tables: b.tables.map(t =>
                  t.id === tableId
                    ? {
                        ...t,
                        columns: t.columns.map(c =>
                          c.id === columnId ? { ...c, ...updates } : c
                        ),
                        updatedAt: new Date()
                      }
                    : t
                ),
                updatedAt: new Date()
              }
            : b
        ),
        updatedAt: new Date()
      };
    });
  }, []);

  const deleteColumn = useCallback((businessId: string, tableId: string, columnId: string) => {
    setEmpire(prev => {
      if (!prev) return prev;
      return {
        ...prev,
        businesses: prev.businesses.map(b =>
          b.id === businessId
            ? {
                ...b,
                tables: b.tables.map(t =>
                  t.id === tableId
                    ? {
                        ...t,
                        columns: t.columns.filter(c => c.id !== columnId),
                        rows: t.rows.map(r => ({
                          ...r,
                          cells: r.cells.filter(cell => cell.columnId !== columnId)
                        })),
                        updatedAt: new Date()
                      }
                    : t
                ),
                updatedAt: new Date()
              }
            : b
        ),
        updatedAt: new Date()
      };
    });
  }, []);

  const addRow = useCallback((businessId: string, tableId: string): string => {
    const rowId = crypto.randomUUID();

    setEmpire(prev => {
      if (!prev) return prev;

      const business = prev.businesses.find(b => b.id === businessId);
      const table = business?.tables.find(t => t.id === tableId);

      if (!table) return prev;

      const newRow: TableRow = {
        id: rowId,
        cells: table.columns.map(col => ({
          columnId: col.id,
          value: col.type === 'multiselect' ? [] : null
        })),
        createdAt: new Date(),
        updatedAt: new Date()
      };

      return {
        ...prev,
        businesses: prev.businesses.map(b =>
          b.id === businessId
            ? {
                ...b,
                tables: b.tables.map(t =>
                  t.id === tableId
                    ? { ...t, rows: [...t.rows, newRow], updatedAt: new Date() }
                    : t
                ),
                updatedAt: new Date()
              }
            : b
        ),
        updatedAt: new Date()
      };
    });

    return rowId;
  }, []);

  const updateRow = useCallback((businessId: string, tableId: string, rowId: string, cells: CellData[]) => {
    setEmpire(prev => {
      if (!prev) return prev;

      const updatedEmpire = {
        ...prev,
        businesses: prev.businesses.map(b =>
          b.id === businessId
            ? {
                ...b,
                tables: b.tables.map(t =>
                  t.id === tableId
                    ? {
                        ...t,
                        rows: t.rows.map(r =>
                          r.id === rowId
                            ? { ...r, cells, updatedAt: new Date() }
                            : r
                        ),
                        updatedAt: new Date()
                      }
                    : t
                ),
                updatedAt: new Date()
              }
            : b
        ),
        updatedAt: new Date()
      };

      return {
        ...updatedEmpire,
        currentCapital: calculateCapitalFromEmpire(updatedEmpire)
      };
    });
  }, []);

  const deleteRow = useCallback((businessId: string, tableId: string, rowId: string) => {
    setEmpire(prev => {
      if (!prev) return prev;

      const updatedEmpire = {
        ...prev,
        businesses: prev.businesses.map(b =>
          b.id === businessId
            ? {
                ...b,
                tables: b.tables.map(t =>
                  t.id === tableId
                    ? {
                        ...t,
                        rows: t.rows.filter(r => r.id !== rowId),
                        updatedAt: new Date()
                      }
                    : t
                ),
                updatedAt: new Date()
              }
            : b
        ),
        updatedAt: new Date()
      };

      return {
        ...updatedEmpire,
        currentCapital: calculateCapitalFromEmpire(updatedEmpire)
      };
    });
  }, []);

  const value: EmpireContextType = {
    empire,
    isLoading,
    initializeEmpire,
    updateEmpire,
    addBusiness,
    updateBusiness,
    deleteBusiness,
    addTable,
    updateTable,
    deleteTable,
    addColumn,
    updateColumn,
    deleteColumn,
    addRow,
    updateRow,
    deleteRow,
    calculateCapital
  };

  return <EmpireContext.Provider value={value}>{children}</EmpireContext.Provider>;
}

export function useEmpire() {
  const context = useContext(EmpireContext);
  if (context === undefined) {
    throw new Error('useEmpire must be used within an EmpireProvider');
  }
  return context;
}
