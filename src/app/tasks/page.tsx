
'use client';

import { useState, useEffect, useMemo } from 'react';
import type { Meeting, ActionItem, ActionItemStatus, ActionItemPriority } from '@/app/types';
import { AppLayout } from '@/components/app-layout';
import { Header } from '@/components/header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { ArrowUpDown, Search, ListFilter } from 'lucide-react';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import Link from 'next/link';
import { cn } from '@/lib/utils';

interface EnrichedActionItem extends ActionItem {
  meetingId: string;
  meetingTitle: string;
  assignee?: string;
  dueDate?: string;
}

type SortKey = 'priority' | 'dueDate' | 'meetingTitle' | 'status';

const priorityOrder: Record<ActionItemPriority, number> = { 'High': 3, 'Medium': 2, 'Low': 1 };
const statusOrder: Record<ActionItemStatus, number> = { 'Pending': 1, 'In Progress': 2, 'Completed': 3 };

export default function TasksPage() {
  const [allTasks, setAllTasks] = useState<EnrichedActionItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('priority');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  
  const [statusFilter, setStatusFilter] = useState<ActionItemStatus[]>([]);
  const [priorityFilter, setPriorityFilter] = useState<ActionItemPriority[]>([]);

  useEffect(() => {
    try {
      const savedMeetings = localStorage.getItem('meetings');
      if (savedMeetings) {
        const meetings: Meeting[] = JSON.parse(savedMeetings);
        const enrichedTasks: EnrichedActionItem[] = meetings.flatMap(meeting =>
          (meeting.actionItems || []).map(item => ({
            ...item,
            id: item.id || crypto.randomUUID(), // Ensure ID exists
            meetingId: meeting.id,
            meetingTitle: meeting.title,
            assignee: meeting.assignments?.[item.id],
            dueDate: meeting.dueDates?.[item.id],
            // Ensure backward compatibility
            priority: item.priority || 'Medium',
            status: item.status || 'Pending',
          }))
        );
        setAllTasks(enrichedTasks);
      }
    } catch (error) {
      console.error("Failed to load meetings from localStorage", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const saveTaskUpdate = (updatedTask: EnrichedActionItem) => {
    try {
      const savedMeetingsRaw = localStorage.getItem('meetings');
      let meetings: Meeting[] = savedMeetingsRaw ? JSON.parse(savedMeetingsRaw) : [];
      
      const meetingIndex = meetings.findIndex(m => m.id === updatedTask.meetingId);
      if (meetingIndex === -1) return;

      const meeting = meetings[meetingIndex];
      const taskIndex = meeting.actionItems.findIndex(t => t.id === updatedTask.id);
      if (taskIndex === -1) return;

      // Update the action item in the meeting
      meeting.actionItems[taskIndex] = {
        ...meeting.actionItems[taskIndex],
        status: updatedTask.status,
        priority: updatedTask.priority,
      };

      meetings[meetingIndex] = meeting;
      localStorage.setItem('meetings', JSON.stringify(meetings));
      
      // Update local state
      setAllTasks(prevTasks => prevTasks.map(task => task.id === updatedTask.id ? updatedTask : task));

    } catch (error) {
      console.error("Failed to save task update", error);
    }
  };

  const handleStatusChange = (task: EnrichedActionItem, newStatus: ActionItemStatus) => {
    const updatedTask = { ...task, status: newStatus };
    saveTaskUpdate(updatedTask);
  };
  
  const handlePriorityChange = (task: EnrichedActionItem, newPriority: ActionItemPriority) => {
    const updatedTask = { ...task, priority: newPriority };
    saveTaskUpdate(updatedTask);
  };

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : 'asc');
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const sortedAndFilteredTasks = useMemo(() => {
    let tasks = [...allTasks];
    
    // Filtering
    tasks = tasks.filter(task => 
      task.text.toLowerCase().includes(searchQuery.toLowerCase()) &&
      (statusFilter.length === 0 || statusFilter.includes(task.status)) &&
      (priorityFilter.length === 0 || priorityFilter.includes(task.priority))
    );

    // Sorting
    tasks.sort((a, b) => {
      let comparison = 0;
      switch (sortKey) {
        case 'priority':
          comparison = priorityOrder[a.priority] - priorityOrder[b.priority];
          break;
        case 'dueDate':
          comparison = (new Date(a.dueDate || 0).getTime()) - (new Date(b.dueDate || 0).getTime());
          break;
        case 'status':
          comparison = statusOrder[a.status] - statusOrder[b.status];
          break;
        case 'meetingTitle':
          comparison = a.meetingTitle.localeCompare(b.meetingTitle);
          break;
      }
      return sortDirection === 'asc' ? comparison : -comparison;
    });

    return tasks;
  }, [allTasks, searchQuery, sortKey, sortDirection, statusFilter, priorityFilter]);

  const toggleFilter = <T extends string>(filter: T[], setFilter: React.Dispatch<React.SetStateAction<T[]>>, value: T) => {
    const newFilter = filter.includes(value) ? filter.filter(f => f !== value) : [...filter, value];
    setFilter(newFilter);
  };

  if (loading) {
    return <AppLayout><LoadingSkeleton /></AppLayout>;
  }

  return (
    <AppLayout>
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-7xl mx-auto animate-fade-in-up">
          <Card>
            <CardHeader>
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                  <div>
                    <CardTitle>All Tasks</CardTitle>
                    <CardDescription>A list of all action items from your meetings.</CardDescription>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="relative w-full sm:max-w-xs">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                        <Input
                            placeholder="Search tasks..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="pl-10"
                        />
                    </div>
                     <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline" size="sm">
                                <ListFilter className="mr-2 h-4 w-4" />
                                Filters
                                { (statusFilter.length > 0 || priorityFilter.length > 0) &&
                                    <Badge variant="secondary" className="ml-2 rounded-full h-5 w-5 flex items-center justify-center p-0">
                                        {statusFilter.length + priorityFilter.length}
                                    </Badge>
                                }
                            </Button>
                        </PopoverTrigger>
                        <PopoverContent className="w-64 p-4" align="end">
                            <div className="space-y-4">
                                <div>
                                    <h4 className="font-medium text-sm mb-2">Status</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {(['Pending', 'In Progress', 'Completed'] as ActionItemStatus[]).map(s => (
                                            <Button key={s} size="sm" variant={statusFilter.includes(s) ? 'default' : 'outline'} onClick={() => toggleFilter(statusFilter, setStatusFilter, s)}>{s}</Button>
                                        ))}
                                    </div>
                                </div>
                                <div>
                                    <h4 className="font-medium text-sm mb-2">Priority</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {(['Low', 'Medium', 'High'] as ActionItemPriority[]).map(p => (
                                            <Button key={p} size="sm" variant={priorityFilter.includes(p) ? 'default' : 'outline'} onClick={() => toggleFilter(priorityFilter, setPriorityFilter, p)}>{p}</Button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </PopoverContent>
                    </Popover>
                  </div>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Task</TableHead>
                    <TableHead>
                       <Button variant="ghost" onClick={() => handleSort('meetingTitle')}>
                        Meeting
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>Assignee</TableHead>
                    <TableHead>
                      <Button variant="ghost" onClick={() => handleSort('dueDate')}>
                        Due Date
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                    <TableHead>
                       <Button variant="ghost" onClick={() => handleSort('priority')}>
                        Priority
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                     <TableHead>
                       <Button variant="ghost" onClick={() => handleSort('status')}>
                        Status
                        <ArrowUpDown className="ml-2 h-4 w-4" />
                      </Button>
                    </TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sortedAndFilteredTasks.length > 0 ? (
                    sortedAndFilteredTasks.map((task) => (
                      <TableRow key={`${task.meetingId}-${task.id}`}>
                        <TableCell className="font-medium max-w-sm break-words">{task.text}</TableCell>
                        <TableCell>
                          <Link href={`/meeting/${task.meetingId}`} className="hover:underline text-primary">
                            {task.meetingTitle}
                          </Link>
                        </TableCell>
                        <TableCell>{task.assignee || 'Unassigned'}</TableCell>
                        <TableCell>{task.dueDate ? new Date(task.dueDate).toLocaleDateString() : 'N/A'}</TableCell>
                        <TableCell>
                          <Select value={task.priority} onValueChange={(val: ActionItemPriority) => handlePriorityChange(task, val)}>
                            <SelectTrigger className={cn(
                              "w-32",
                              task.priority === 'High' && "text-red-600",
                              task.priority === 'Medium' && "text-yellow-600",
                              task.priority === 'Low' && "text-green-600",
                            )}>
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Low">Low</SelectItem>
                              <SelectItem value="Medium">Medium</SelectItem>
                              <SelectItem value="High">High</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                        <TableCell>
                           <Select value={task.status} onValueChange={(val: ActionItemStatus) => handleStatusChange(task, val)}>
                            <SelectTrigger className="w-36">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="Pending">Pending</SelectItem>
                              <SelectItem value="In Progress">In Progress</SelectItem>
                              <SelectItem value="Completed">Completed</SelectItem>
                            </SelectContent>
                          </Select>
                        </TableCell>
                      </TableRow>
                    ))
                  ) : (
                    <TableRow>
                        <TableCell colSpan={6} className="h-24 text-center">
                            No tasks found.
                        </TableCell>
                    </TableRow>
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </main>
    </AppLayout>
  );
}

function LoadingSkeleton() {
  return (
    <div className="p-4 md:p-8">
      <Card>
        <CardHeader>
          <Skeleton className="h-8 w-48" />
          <Skeleton className="h-4 w-64 mt-2" />
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
            <Skeleton className="h-10 w-full" />
             <Skeleton className="h-10 w-full" />
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
