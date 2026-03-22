import React, { useState, useMemo } from 'react'
import { useApp } from '../context/AppContext'
import { Task, TaskStatus, Priority } from '../types'
import { Button } from '../components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from '../components/ui/dialog'
import { Input } from '../components/ui/input'
import { Label } from '../components/ui/label'
import { Textarea } from '../components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../components/ui/select'
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '../components/ui/table'
import { Badge } from '../components/ui/badge'
import { Plus, Trash2, Edit, ListTodo } from 'lucide-react'
import { format, parseISO, isToday, isPast } from 'date-fns'
import { ru } from 'date-fns/locale'
import { toast } from 'sonner'
import { Card } from '../components/ui/card'

export const TasksPage: React.FC = () => {
  const { tasks, projects, createTask, updateTask, deleteTask } = useApp()
  const [open, setOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<string | null>(null)

  // Form fields
  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<TaskStatus>(TaskStatus.TODO)
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM)
  const [projectId, setProjectId] = useState<string>('')
  const [dueDate, setDueDate] = useState('')

  // Filters
  const [filterProject, setFilterProject] = useState<string>('all')
  const [filterStatus, setFilterStatus] = useState<string>('all')
  const [filterPriority, setFilterPriority] = useState<string>('all')
  const [sortBy, setSortBy] = useState<string>('createdAt')

  const filteredAndSortedTasks = useMemo(() => {
    let filtered = [...tasks]

    if (filterProject !== 'all') {
      filtered = filtered.filter(t => t.projectId === filterProject)
    }
    if (filterStatus !== 'all') {
      filtered = filtered.filter(t => t.status === filterStatus)
    }
    if (filterPriority !== 'all') {
      filtered = filtered.filter(t => t.priority === filterPriority)
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'title':
          return a.title.localeCompare(b.title)
        case 'dueDate':
          if (!a.dueDate) return 1
          if (!b.dueDate) return -1
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime()
        case 'priority':
          const priorityOrder = { HIGH: 0, MEDIUM: 1, LOW: 2 }
          return priorityOrder[a.priority] - priorityOrder[b.priority]
        case 'createdAt':
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          )
      }
    })

    return filtered
  }, [tasks, filterProject, filterStatus, filterPriority, sortBy])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (editingTask) {
      updateTask(editingTask, {
        title,
        description,
        status,
        priority,
        projectId: projectId || undefined,
        dueDate: dueDate || undefined,
      })
      toast.success('Задача обновлена')
    } else {
      createTask({
        title,
        description,
        status,
        priority,
        projectId: projectId || undefined,
        dueDate: dueDate || undefined,
      })
      toast.success('Задача создана')
    }

    handleClose()
  }

  const handleEdit = (task: Task) => {
    setEditingTask(task.id)
    setTitle(task.title)
    setDescription(task.description || '')
    setStatus(task.status)
    setPriority(task.priority)
    setProjectId(task.projectId || '')
    setDueDate(task.dueDate ? format(parseISO(task.dueDate), 'yyyy-MM-dd') : '')
    setOpen(true)
  }

  const handleDelete = (id: string) => {
    if (confirm('Вы уверены что хотите удалить эту задачу?')) {
      deleteTask(id)
      toast.success('Задача удалена')
    }
  }

  const handleClose = () => {
    setOpen(false)
    setEditingTask(null)
    setTitle('')
    setDescription('')
    setStatus(TaskStatus.TODO)
    setPriority(Priority.MEDIUM)
    setProjectId('')
    setDueDate('')
  }

  const getStatusBadge = (status: TaskStatus) => {
    const variants: Record<TaskStatus, { variant: any; label: string }> = {
      [TaskStatus.TODO]: { variant: 'secondary', label: 'К выполнению' },
      [TaskStatus.IN_PROGRESS]: { variant: 'default', label: 'В работе' },
      [TaskStatus.REVIEW]: { variant: 'outline', label: 'На проверке' },
      [TaskStatus.DONE]: { variant: 'default', label: 'Готово' },
    }
    return variants[status]
  }

  const getPriorityBadge = (priority: Priority) => {
    const styles: Record<Priority, { className: string; label: string }> = {
      [Priority.HIGH]: {
        className: 'bg-red-100 text-red-800',
        label: 'Высокий',
      },
      [Priority.MEDIUM]: {
        className: 'bg-yellow-100 text-yellow-800',
        label: 'Средний',
      },
      [Priority.LOW]: {
        className: 'bg-green-100 text-green-800',
        label: 'Низкий',
      },
    }
    return styles[priority]
  }

  const getProjectById = (id?: string) => {
    return projects.find(p => p.id === id)
  }

  return (
    <div className='space-y-6'>
      <div className='flex justify-between items-center'>
        <div>
          <h1 className='text-3xl mb-2'>Задачи</h1>
          <p className='text-gray-600'>Управление всеми задачами</p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button className='flex items-center gap-2'>
              <Plus className='size-4' />
              Создать задачу
            </Button>
          </DialogTrigger>
          <DialogContent className='max-w-2xl'>
            <DialogHeader>
              <DialogTitle>
                {editingTask ? 'Редактировать задачу' : 'Новая задача'}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit}>
              <div className='space-y-4 py-4'>
                <div className='space-y-2'>
                  <Label htmlFor='title'>Название *</Label>
                  <Input
                    id='title'
                    value={title}
                    onChange={e => setTitle(e.target.value)}
                    placeholder='Название задачи'
                    required
                  />
                </div>

                <div className='space-y-2'>
                  <Label htmlFor='description'>Описание</Label>
                  <Textarea
                    id='description'
                    value={description}
                    onChange={e => setDescription(e.target.value)}
                    placeholder='Подробное описание задачи...'
                    rows={3}
                  />
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='status'>Статус</Label>
                    <Select
                      value={status}
                      onValueChange={val => setStatus(val as TaskStatus)}
                    >
                      <SelectTrigger id='status'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={TaskStatus.TODO}>
                          К выполнению
                        </SelectItem>
                        <SelectItem value={TaskStatus.IN_PROGRESS}>
                          В работе
                        </SelectItem>
                        <SelectItem value={TaskStatus.REVIEW}>
                          На проверке
                        </SelectItem>
                        <SelectItem value={TaskStatus.DONE}>Готово</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='priority'>Приоритет</Label>
                    <Select
                      value={priority}
                      onValueChange={val => setPriority(val as Priority)}
                    >
                      <SelectTrigger id='priority'>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value={Priority.LOW}>Низкий</SelectItem>
                        <SelectItem value={Priority.MEDIUM}>Средний</SelectItem>
                        <SelectItem value={Priority.HIGH}>Высокий</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div className='grid grid-cols-2 gap-4'>
                  <div className='space-y-2'>
                    <Label htmlFor='project'>Проект</Label>
                    <Select value={projectId} onValueChange={setProjectId}>
                      <SelectTrigger id='project'>
                        <SelectValue placeholder='Без проекта' />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value='Без проекта'>Без проекта</SelectItem>
                        {projects.map(project => (
                          <SelectItem key={project.id} value={project.id}>
                            {project.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className='space-y-2'>
                    <Label htmlFor='dueDate'>Срок выполнения</Label>
                    <Input
                      id='dueDate'
                      type='date'
                      value={dueDate}
                      onChange={e => setDueDate(e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <DialogFooter>
                <Button type='button' variant='outline' onClick={handleClose}>
                  Отмена
                </Button>
                <Button type='submit'>
                  {editingTask ? 'Сохранить' : 'Создать'}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <Card className='p-4'>
        <div className='grid grid-cols-1 md:grid-cols-4 gap-4'>
          <div className='space-y-2'>
            <Label>Проект</Label>
            <Select value={filterProject} onValueChange={setFilterProject}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>Все проекты</SelectItem>
                {projects.map(project => (
                  <SelectItem key={project.id} value={project.id}>
                    {project.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className='space-y-2'>
            <Label>Статус</Label>
            <Select value={filterStatus} onValueChange={setFilterStatus}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>Все статусы</SelectItem>
                <SelectItem value={TaskStatus.TODO}>К выполнению</SelectItem>
                <SelectItem value={TaskStatus.IN_PROGRESS}>В работе</SelectItem>
                <SelectItem value={TaskStatus.REVIEW}>На проверке</SelectItem>
                <SelectItem value={TaskStatus.DONE}>Готово</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className='space-y-2'>
            <Label>Приоритет</Label>
            <Select value={filterPriority} onValueChange={setFilterPriority}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='all'>Все приоритеты</SelectItem>
                <SelectItem value={Priority.HIGH}>Высокий</SelectItem>
                <SelectItem value={Priority.MEDIUM}>Средний</SelectItem>
                <SelectItem value={Priority.LOW}>Низкий</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className='space-y-2'>
            <Label>Сортировка</Label>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value='createdAt'>По дате создания</SelectItem>
                <SelectItem value='title'>По названию</SelectItem>
                <SelectItem value='dueDate'>По сроку</SelectItem>
                <SelectItem value='priority'>По приоритету</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
      </Card>

      {/* Tasks Table */}
      {filteredAndSortedTasks.length === 0 ? (
        <Card className='p-12'>
          <div className='text-center'>
            <ListTodo className='size-16 text-gray-300 mx-auto mb-4' />
            <h3 className='text-xl mb-2'>Нет задач</h3>
            <p className='text-gray-600 mb-4'>Создайте свою первую задачу</p>
            <Button
              onClick={() => setOpen(true)}
              className='flex items-center gap-2 mx-auto'
            >
              <Plus className='size-4' />
              Создать задачу
            </Button>
          </div>
        </Card>
      ) : (
        <Card>
          <div className='overflow-x-auto'>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Название</TableHead>
                  <TableHead>Проект</TableHead>
                  <TableHead>Статус</TableHead>
                  <TableHead>Приоритет</TableHead>
                  <TableHead>Срок</TableHead>
                  <TableHead className='text-right'>Действия</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAndSortedTasks.map(task => {
                  const project = getProjectById(task.projectId)
                  const statusInfo = getStatusBadge(task.status)
                  const priorityInfo = getPriorityBadge(task.priority)
                  const isOverdue =
                    task.dueDate &&
                    isPast(parseISO(task.dueDate)) &&
                    task.status !== TaskStatus.DONE

                  return (
                    <TableRow key={task.id}>
                      <TableCell>
                        <div>
                          <div>{task.title}</div>
                          {task.description && (
                            <div className='text-sm text-gray-500 line-clamp-1'>
                              {task.description}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {project ? (
                          <span
                            className='inline-flex items-center gap-2 px-2 py-1 rounded text-sm'
                            style={{
                              backgroundColor: project.color
                                ? `${project.color}20`
                                : '#f3f4f6',
                              color: project.color || '#6b7280',
                            }}
                          >
                            <span
                              className='size-2 rounded-full'
                              style={{ backgroundColor: project.color }}
                            />
                            {project.name}
                          </span>
                        ) : (
                          <span className='text-gray-400 text-sm'>—</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <Badge variant={statusInfo.variant}>
                          {statusInfo.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <Badge className={priorityInfo.className}>
                          {priorityInfo.label}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {task.dueDate ? (
                          <span className={isOverdue ? 'text-red-600' : ''}>
                            {format(parseISO(task.dueDate), 'd MMMM yyyy', {
                              locale: ru,
                            })}
                            {isOverdue && ' (просрочено)'}
                          </span>
                        ) : (
                          <span className='text-gray-400'>—</span>
                        )}
                      </TableCell>
                      <TableCell className='text-right'>
                        <div className='flex gap-2 justify-end'>
                          <Button
                            variant='ghost'
                            size='sm'
                            onClick={() => handleEdit(task)}
                          >
                            <Edit className='size-4' />
                          </Button>
                          <Button
                            variant='ghost'
                            size='sm'
                            onClick={() => handleDelete(task.id)}
                          >
                            <Trash2 className='size-4 text-red-600' />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  )
                })}
              </TableBody>
            </Table>
          </div>
        </Card>
      )}
    </div>
  )
}
