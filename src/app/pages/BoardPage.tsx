import React, { useState } from 'react'
import { DndProvider, useDrag, useDrop } from 'react-dnd'
import { HTML5Backend } from 'react-dnd-html5-backend'
import { useApp } from '../context/AppContext'
import { Task, TaskStatus, Priority } from '../types'
import { Card, CardContent } from '../components/ui/card'
import { Badge } from '../components/ui/badge'
import { Button } from '../components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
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
import { Plus, Edit, Trash2 } from 'lucide-react'
import { format, parseISO, isPast } from 'date-fns'
import { ru } from 'date-fns/locale'
import { toast } from 'sonner'

interface DraggableTaskProps {
  task: Task
  onEdit: (task: Task) => void
  onDelete: (id: string) => void
}

const DraggableTask: React.FC<DraggableTaskProps> = ({
  task,
  onEdit,
  onDelete,
}) => {
  const { projects } = useApp()
  const [{ isDragging }, drag] = useDrag({
    type: 'TASK',
    item: { id: task.id, status: task.status },
    collect: monitor => ({
      isDragging: monitor.isDragging(),
    }),
  })

  const project = projects.find(p => p.id === task.projectId)

  const getPriorityColor = (priority: Priority) => {
    switch (priority) {
      case Priority.HIGH:
        return 'border-red-500'
      case Priority.MEDIUM:
        return 'border-yellow-500'
      case Priority.LOW:
        return 'border-green-500'
      default:
        return 'border-gray-500'
    }
  }

  const isOverdue =
    task.dueDate &&
    isPast(parseISO(task.dueDate)) &&
    task.status !== TaskStatus.DONE

  return (
    <div ref={drag} className={`cursor-move ${isDragging ? 'opacity-50' : ''}`}>
      <Card
        className={`border-l-4 ${getPriorityColor(task.priority)} hover:shadow-md transition-shadow`}
      >
        <CardContent className='p-4'>
          <div className='space-y-3'>
            <div className='flex items-start justify-between gap-2'>
              <h4 className='text-sm flex-1'>{task.title}</h4>
              <div className='flex gap-1'>
                <Button
                  variant='ghost'
                  size='sm'
                  className='size-7 p-0'
                  onClick={() => onEdit(task)}
                >
                  <Edit className='size-3' />
                </Button>
                <Button
                  variant='ghost'
                  size='sm'
                  className='size-7 p-0'
                  onClick={() => onDelete(task.id)}
                >
                  <Trash2 className='size-3 text-red-600' />
                </Button>
              </div>
            </div>

            {task.description && (
              <p className='text-xs text-gray-600 line-clamp-2'>
                {task.description}
              </p>
            )}

            <div className='flex items-center justify-between gap-2'>
              {project ? (
                <span
                  className='text-xs px-2 py-1 rounded truncate'
                  style={{
                    backgroundColor: project.color
                      ? `${project.color}20`
                      : '#f3f4f6',
                    color: project.color || '#6b7280',
                  }}
                >
                  {project.name}
                </span>
              ) : (
                <span className='text-xs text-gray-400'>Без проекта</span>
              )}

              {task.dueDate && (
                <span
                  className={`text-xs ${isOverdue ? 'text-red-600' : 'text-gray-500'}`}
                >
                  {format(parseISO(task.dueDate), 'd MMM', { locale: ru })}
                </span>
              )}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}

interface DropZoneProps {
  status: TaskStatus
  children: React.ReactNode
  onDrop: (taskId: string, newStatus: TaskStatus) => void
}

const DropZone: React.FC<DropZoneProps> = ({ status, children, onDrop }) => {
  const [{ isOver }, drop] = useDrop({
    accept: 'TASK',
    drop: (item: { id: string; status: TaskStatus }) => {
      if (item.status !== status) {
        onDrop(item.id, status)
      }
    },
    collect: monitor => ({
      isOver: monitor.isOver(),
    }),
  })

  const statusLabels = {
    [TaskStatus.TODO]: 'К выполнению',
    [TaskStatus.IN_PROGRESS]: 'В работе',
    [TaskStatus.REVIEW]: 'На проверке',
    [TaskStatus.DONE]: 'Готово',
  }

  const statusColors = {
    [TaskStatus.TODO]: 'bg-gray-100',
    [TaskStatus.IN_PROGRESS]: 'bg-blue-100',
    [TaskStatus.REVIEW]: 'bg-yellow-100',
    [TaskStatus.DONE]: 'bg-green-100',
  }

  return (
    <div className='flex-1 min-w-80'>
      <div className='mb-4'>
        <h3 className='text-sm uppercase tracking-wider text-gray-600'>
          {statusLabels[status]}
        </h3>
      </div>
      <div
        ref={drop}
        className={`min-h-96 p-4 rounded-lg ${statusColors[status]} ${
          isOver ? 'ring-2 ring-indigo-500' : ''
        } transition-all`}
      >
        {children}
      </div>
    </div>
  )
}

const BoardPageContent: React.FC = () => {
  const { tasks, projects, updateTask, createTask, deleteTask } = useApp()
  const [open, setOpen] = useState(false)
  const [editingTask, setEditingTask] = useState<string | null>(null)

  const [title, setTitle] = useState('')
  const [description, setDescription] = useState('')
  const [status, setStatus] = useState<TaskStatus>(TaskStatus.TODO)
  const [priority, setPriority] = useState<Priority>(Priority.MEDIUM)
  const [projectId, setProjectId] = useState<string>('')
  const [dueDate, setDueDate] = useState('')

  const handleDrop = (taskId: string, newStatus: TaskStatus) => {
    updateTask(taskId, { status: newStatus })
    toast.success('Статус задачи обновлен')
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

  const tasksByStatus = {
    [TaskStatus.TODO]: tasks.filter(t => t.status === TaskStatus.TODO),
    [TaskStatus.IN_PROGRESS]: tasks.filter(
      t => t.status === TaskStatus.IN_PROGRESS,
    ),
    [TaskStatus.REVIEW]: tasks.filter(t => t.status === TaskStatus.REVIEW),
    [TaskStatus.DONE]: tasks.filter(t => t.status === TaskStatus.DONE),
  }

  return (
    <div className='space-y-6'>
      <div className='flex justify-between items-center'>
        <div>
          <h1 className='text-3xl mb-2'>Канбан-доска</h1>
          <p className='text-gray-600'>Перетаскивайте задачи между колонками</p>
        </div>

        <Dialog open={open} onOpenChange={setOpen}>
          <Button
            onClick={() => setOpen(true)}
            className='flex items-center gap-2'
          >
            <Plus className='size-4' />
            Создать задачу
          </Button>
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

      <div className='flex gap-4 overflow-x-auto pb-4'>
        {Object.entries(tasksByStatus).map(([statusKey, statusTasks]) => (
          <DropZone
            key={statusKey}
            status={statusKey as TaskStatus}
            onDrop={handleDrop}
          >
            <div className='space-y-3'>
              <div className='text-sm text-gray-600 mb-3'>
                {statusTasks.length} задач
              </div>
              {statusTasks.map(task => (
                <DraggableTask
                  key={task.id}
                  task={task}
                  onEdit={handleEdit}
                  onDelete={handleDelete}
                />
              ))}
              {statusTasks.length === 0 && (
                <div className='text-center py-8 text-gray-400 text-sm'>
                  Перетащите задачи сюда
                </div>
              )}
            </div>
          </DropZone>
        ))}
      </div>
    </div>
  )
}

export const BoardPage: React.FC = () => {
  return (
    <DndProvider backend={HTML5Backend}>
      <BoardPageContent />
    </DndProvider>
  )
}
