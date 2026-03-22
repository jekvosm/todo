import React, { useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle } from '../components/ui/card';
import { TaskStatus } from '../types';
import { 
  CheckCircle2, 
  Circle, 
  Clock, 
  AlertCircle,
  TrendingUp
} from 'lucide-react';
import { format, isToday, isPast, parseISO } from 'date-fns';
import { ru } from 'date-fns/locale';

export const DashboardPage: React.FC = () => {
  const { tasks, projects } = useApp();

  const stats = useMemo(() => {
    const total = tasks.length;
    const completed = tasks.filter(t => t.status === TaskStatus.DONE).length;
    const overdue = tasks.filter(t => 
      t.dueDate && isPast(parseISO(t.dueDate)) && t.status !== TaskStatus.DONE
    ).length;
    const today = tasks.filter(t => 
      t.dueDate && isToday(parseISO(t.dueDate))
    ).length;

    return { total, completed, overdue, today };
  }, [tasks]);

  const tasksByStatus = useMemo(() => {
    return {
      [TaskStatus.TODO]: tasks.filter(t => t.status === TaskStatus.TODO),
      [TaskStatus.IN_PROGRESS]: tasks.filter(t => t.status === TaskStatus.IN_PROGRESS),
      [TaskStatus.REVIEW]: tasks.filter(t => t.status === TaskStatus.REVIEW),
      [TaskStatus.DONE]: tasks.filter(t => t.status === TaskStatus.DONE),
    };
  }, [tasks]);

  const getProjectById = (id?: string) => {
    return projects.find(p => p.id === id);
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case 'HIGH': return 'bg-red-500';
      case 'MEDIUM': return 'bg-yellow-500';
      case 'LOW': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const statCards = [
    {
      title: 'Всего задач',
      value: stats.total,
      icon: Circle,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      title: 'Выполненные',
      value: stats.completed,
      icon: CheckCircle2,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      title: 'Просроченные',
      value: stats.overdue,
      icon: AlertCircle,
      color: 'text-red-600',
      bgColor: 'bg-red-100'
    },
    {
      title: 'На сегодня',
      value: stats.today,
      icon: Clock,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl mb-2">Дашборд</h1>
        <p className="text-gray-600">Обзор ваших задач и проектов</p>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.title}>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-gray-600">{stat.title}</p>
                    <p className="text-3xl mt-2">{stat.value}</p>
                  </div>
                  <div className={`${stat.bgColor} ${stat.color} p-3 rounded-full`}>
                    <Icon className="size-6" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Kanban Board */}
      <div>
        <div className="flex items-center gap-2 mb-4">
          <TrendingUp className="size-6 text-indigo-600" />
          <h2 className="text-2xl">Канбан-доска</h2>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(tasksByStatus).map(([status, statusTasks]) => {
            const statusLabels = {
              [TaskStatus.TODO]: 'К выполнению',
              [TaskStatus.IN_PROGRESS]: 'В работе',
              [TaskStatus.REVIEW]: 'На проверке',
              [TaskStatus.DONE]: 'Готово'
            };

            const statusColors = {
              [TaskStatus.TODO]: 'border-gray-300',
              [TaskStatus.IN_PROGRESS]: 'border-blue-300',
              [TaskStatus.REVIEW]: 'border-yellow-300',
              [TaskStatus.DONE]: 'border-green-300'
            };

            return (
              <div key={status}>
                <div className="mb-3">
                  <h3 className="text-sm text-gray-600 uppercase tracking-wider">
                    {statusLabels[status as TaskStatus]}
                  </h3>
                  <p className="text-sm text-gray-500">{statusTasks.length} задач</p>
                </div>
                
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {statusTasks.map(task => {
                    const project = getProjectById(task.projectId);
                    return (
                      <Card 
                        key={task.id} 
                        className={`border-l-4 ${statusColors[status as TaskStatus]} hover:shadow-md transition-shadow`}
                      >
                        <CardContent className="p-4">
                          <div className="flex items-start justify-between gap-2 mb-2">
                            <h4 className="text-sm line-clamp-2">{task.title}</h4>
                            <div className={`size-2 rounded-full ${getPriorityColor(task.priority)} flex-shrink-0 mt-1`} />
                          </div>
                          
                          {task.description && (
                            <p className="text-xs text-gray-600 line-clamp-2 mb-2">
                              {task.description}
                            </p>
                          )}
                          
                          <div className="flex items-center justify-between text-xs text-gray-500">
                            {project && (
                              <span 
                                className="px-2 py-1 rounded"
                                style={{ 
                                  backgroundColor: project.color ? `${project.color}20` : '#f3f4f6',
                                  color: project.color || '#6b7280'
                                }}
                              >
                                {project.name}
                              </span>
                            )}
                            {task.dueDate && (
                              <span className={isPast(parseISO(task.dueDate)) && status !== TaskStatus.DONE ? 'text-red-600' : ''}>
                                {format(parseISO(task.dueDate), 'd MMM', { locale: ru })}
                              </span>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    );
                  })}
                  
                  {statusTasks.length === 0 && (
                    <div className="text-center py-8 text-gray-400 text-sm">
                      Нет задач
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
