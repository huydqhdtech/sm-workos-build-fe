'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import useGetTaskTypes from './hooks/queries/useGetTaskTypes';
import useGetProjects from './hooks/queries/useGetProjects';
import { ProductionDto, TaskTypeDto } from '@/auto/task-service';

interface TaskContextType {
  taskTypes: TaskTypeDto[];
  projects: ProductionDto[];
  isLoading: boolean;
  error: string | null;
  refetchTaskTypes: () => void;
  refetchProjects: () => void;
}

const TaskContext = createContext<TaskContextType | undefined>(undefined);

export const useTaskContext = () => {
  const context = useContext(TaskContext);
  if (!context) {
    throw new Error('useTaskContext must be used within a TaskProvider');
  }
  return context;
};

interface TaskProviderProps {
  children: ReactNode;
}

export const TaskProvider: React.FC<TaskProviderProps> = ({ children }) => {
  const {
    data: taskTypesData = [],
    isPending: taskTypesLoading,
    error: taskTypesError,
    refetch: refetchTaskTypes
  } = useGetTaskTypes();

  const {
    data: projectsData = [],
    isPending: projectsLoading,
    error: projectsError,
    refetch: refetchProjects
  } = useGetProjects();

  const isLoading = taskTypesLoading || projectsLoading;
  const error = taskTypesError?.message || projectsError?.message || null;

  const value: TaskContextType = {
    taskTypes: taskTypesData,
    projects: projectsData,
    isLoading,
    error,
    refetchTaskTypes,
    refetchProjects,
  };

  return React.createElement(
    TaskContext.Provider,
    { value },
    children
  );
};

