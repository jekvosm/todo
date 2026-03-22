import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '../components/ui/card';
import { Button } from '../components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from '../components/ui/dialog';
import { Input } from '../components/ui/input';
import { Label } from '../components/ui/label';
import { Textarea } from '../components/ui/textarea';
import { Plus, Trash2, Edit, FolderKanban } from 'lucide-react';
import { TaskStatus } from '../types';
import { Progress } from '../components/ui/progress';
import { toast } from 'sonner';

export const ProjectsPage: React.FC = () => {
  const { projects, tasks, createProject, updateProject, deleteProject } = useApp();
  const [open, setOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<string | null>(null);
  
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState('#6366f1');

  const projectsWithStats = useMemo(() => {
    return projects.map(project => {
      const projectTasks = tasks.filter(t => t.projectId === project.id);
      const completedTasks = projectTasks.filter(t => t.status === TaskStatus.DONE);
      const progress = projectTasks.length > 0 
        ? Math.round((completedTasks.length / projectTasks.length) * 100)
        : 0;

      return {
        ...project,
        totalTasks: projectTasks.length,
        completedTasks: completedTasks.length,
        progress
      };
    });
  }, [projects, tasks]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (editingProject) {
      updateProject(editingProject, { name, description, color });
      toast.success('Проект обновлен');
    } else {
      createProject({ name, description, color });
      toast.success('Проект создан');
    }
    
    handleClose();
  };

  const handleEdit = (project: typeof projectsWithStats[0]) => {
    setEditingProject(project.id);
    setName(project.name);
    setDescription(project.description || '');
    setColor(project.color || '#6366f1');
    setOpen(true);
  };

  const handleDelete = (id: string) => {
    if (confirm('Вы уверены? Все задачи проекта будут удалены.')) {
      deleteProject(id);
      toast.success('Проект удален');
    }
  };

  const handleClose = () => {
    setOpen(false);
    setEditingProject(null);
    setName('');
    setDescription('');
    setColor('#6366f1');
  };

  const colorPresets = [
    '#6366f1', '#ec4899', '#f59e0b', '#10b981', '#3b82f6', 
    '#8b5cf6', '#ef4444', '#14b8a6', '#f97316', '#06b6d4'
  ];

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl mb-2">Проекты</h1>
          <p className="text-gray-600">Управление вашими проектами</p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="size-4" />
              Создать проект
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>
                {editingProject ? 'Редактировать проект' : 'Новый проект'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="name">Название проекта *</Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Мой проект"
                    required
                  />
                </div>
                
                <div className="space-y-2">
                  <Label htmlFor="description">Описание</Label>
                  <Textarea
                    id="description"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Краткое описание проекта..."
                    rows={3}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Цвет проекта</Label>
                  <div className="flex gap-2 flex-wrap">
                    {colorPresets.map(preset => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setColor(preset)}
                        className={`size-10 rounded-full border-2 transition-all ${
                          color === preset ? 'border-gray-900 scale-110' : 'border-gray-300'
                        }`}
                        style={{ backgroundColor: preset }}
                      />
                    ))}
                  </div>
                  <Input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="h-10 cursor-pointer"
                  />
                </div>
              </div>

              <DialogFooter>
                <Button type="button" variant="outline" onClick={handleClose}>
                  Отмена
                </Button>
                <Button type="submit">
                  {editingProject ? 'Сохранить' : 'Создать'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {projectsWithStats.length === 0 ? (
        <Card className="p-12">
          <div className="text-center">
            <FolderKanban className="size-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl mb-2">Нет проектов</h3>
            <p className="text-gray-600 mb-4">
              Создайте свой первый проект для организации задач
            </p>
            <Button onClick={() => setOpen(true)} className="flex items-center gap-2 mx-auto">
              <Plus className="size-4" />
              Создать проект
            </Button>
          </div>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projectsWithStats.map(project => (
            <Card key={project.id} className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="flex items-center gap-2">
                      <div 
                        className="size-4 rounded-full flex-shrink-0"
                        style={{ backgroundColor: project.color }}
                      />
                      <span className="line-clamp-1">{project.name}</span>
                    </CardTitle>
                    {project.description && (
                      <CardDescription className="mt-2 line-clamp-2">
                        {project.description}
                      </CardDescription>
                    )}
                  </div>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleEdit(project)}
                    >
                      <Edit className="size-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDelete(project.id)}
                    >
                      <Trash2 className="size-4 text-red-600" />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span className="text-gray-600">Прогресс</span>
                      <span>{project.progress}%</span>
                    </div>
                    <Progress value={project.progress} />
                  </div>
                  
                  <div className="flex justify-between text-sm text-gray-600">
                    <span>Всего задач: {project.totalTasks}</span>
                    <span>Готово: {project.completedTasks}</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
};
