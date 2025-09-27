import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useApi, ChildProfile, SituationRecord } from '../hooks/useApi';

interface AppContextType {
  children: ChildProfile[];
  situations: SituationRecord[];
  selectedChild: ChildProfile | null;
  loading: boolean;
  error: string | null;
  refreshChildren: () => Promise<void>;
  refreshSituations: () => Promise<void>;
  setSelectedChild: (child: ChildProfile | null) => void;
  addChild: (name: string, age: number) => Promise<void>;
  removeChild: (id: string) => Promise<void>;
}

const AppContext = createContext<AppContextType | undefined>(undefined);

interface AppProviderProps {
  children: ReactNode;
}

export const AppProvider: React.FC<AppProviderProps> = ({ children }) => {
  const api = useApi();
  const [childrenList, setChildrenList] = useState<ChildProfile[]>([]);
  const [situations, setSituations] = useState<SituationRecord[]>([]);
  const [selectedChild, setSelectedChild] = useState<ChildProfile | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refreshChildren = async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedChildren = await api.getChildren();
      setChildrenList(fetchedChildren);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar crianças');
    } finally {
      setLoading(false);
    }
  };

  const refreshSituations = async () => {
    try {
      setLoading(true);
      setError(null);
      const fetchedSituations = await api.getSituations();
      setSituations(fetchedSituations);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar situações');
    } finally {
      setLoading(false);
    }
  };

  const addChild = async (name: string, age: number) => {
    try {
      setLoading(true);
      setError(null);
      await api.createChild(name, age);
      await refreshChildren();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao adicionar criança');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  const removeChild = async (id: string) => {
    try {
      setLoading(true);
      setError(null);
      await api.deleteChild(id);
      await refreshChildren();
      if (selectedChild?.id === id) {
        setSelectedChild(null);
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao remover criança');
      throw err;
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    refreshChildren();
    refreshSituations();
  }, []);

  const contextValue: AppContextType = {
    children: childrenList,
    situations,
    selectedChild,
    loading,
    error,
    refreshChildren,
    refreshSituations,
    setSelectedChild,
    addChild,
    removeChild,
  };

  return (
    <AppContext.Provider value={contextValue}>
      {children}
    </AppContext.Provider>
  );
};

export const useAppContext = () => {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useAppContext must be used within an AppProvider');
  }
  return context;
};