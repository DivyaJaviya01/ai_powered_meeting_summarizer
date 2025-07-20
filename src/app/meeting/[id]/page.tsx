
'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import type { Meeting, ActionItem, ManualNode } from '@/app/types';
import { AppLayout } from '@/components/app-layout';
import { Header } from '@/components/header';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Skeleton } from '@/components/ui/skeleton';
import { DatePicker } from '@/components/ui/date-picker';
import { ArrowLeft, Trash2, Pencil, Download, Plus, Save, CheckCircle2, ListTodo, FileText, ChevronRight, NotebookPen, FileDown } from 'lucide-react';
import { Separator } from '@/components/ui/separator';
import { useToast } from '@/hooks/use-toast';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';
import { Textarea } from '@/components/ui/textarea';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { generateMeetingPdf } from '@/lib/pdf';

export default function MeetingDetailsPage() {
  const router = useRouter();
  const params = useParams();
  const { id } = params;
  const { toast } = useToast();
  
  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [loading, setLoading] = useState(true);
  // Helper to highlight negative segments
  const highlightSegments = (text: string, segments: string[] = []) => {
    if (!segments.length) return text;
    let highlighted = text;
    segments.forEach(seg => {
      if (!seg) return;
      const escaped = seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'gi');
      highlighted = highlighted.replace(regex, match => `@@HL@@${match}@@END@@`);
    });
    return highlighted.split(/@@HL@@|@@END@@/g).map((part, idx) =>
      segments.includes(part) ? <span key={idx} className="text-red-600 font-semibold">{part}</span> : part
    );
  };

  const [isEditingActionItems, setIsEditingActionItems] = useState(false);
  const [editableActionItems, setEditableActionItems] = useState<ActionItem[]>([]);
  const [newActionItemText, setNewActionItemText] = useState('');
  
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editableNode, setEditableNode] = useState<{ title: string, content: string }>({ title: '', content: '' });


  useEffect(() => {
    if (typeof id !== 'string') {
      setLoading(false);
      return;
    }
    async function fetchMeeting() {
      try {
        const res = await fetch(`/api/meetings/${id}`);
        const data = await res.json();
        if (res.ok) {
          let parsedManualNodes: ManualNode[] = [];
          try {
            parsedManualNodes = data.manualNotes ? JSON.parse(data.manualNotes) : [];
          } catch (err) {
            console.error('Failed to parse manual notes', err);
          }
          const meetingWithNotes = { ...data, manualNodes: parsedManualNodes } as Meeting;
          setMeeting(meetingWithNotes);
          setEditableActionItems(meetingWithNotes.actionItems);
        } else {
          toast({ title: data.error || 'Failed to load meeting', variant: 'destructive' });
          router.push('/dashboard');
        }
      } catch (error) {
        toast({ title: 'Failed to load meeting', variant: 'destructive' });
        router.push('/dashboard');
      } finally {
        setLoading(false);
      }
    }
    fetchMeeting();
  }, [id, router, toast]);

  const saveMeeting = async (updatedMeeting: Meeting) => {
    if (typeof id !== 'string') return;
    try {
      const res = await fetch(`/api/meetings/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: updatedMeeting.title,
          transcript: updatedMeeting.transcript,
          summary: updatedMeeting.summary,
          participants: updatedMeeting.participants,
          manualNotes: JSON.stringify(updatedMeeting.manualNodes || []),
          actionItems: updatedMeeting.actionItems,
          sentimentScore: updatedMeeting.sentimentScore,
          sentimentCategory: updatedMeeting.sentimentCategory,
          negativeSegments: updatedMeeting.negativeSegments,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: data.error || 'Failed to save changes', variant: 'destructive' });
        return;
      }
      // Ensure manual notes array is set from response (parse back)
      let parsedManualNodes: ManualNode[] = [];
      try {
        parsedManualNodes = data.meeting.manualNotes ? JSON.parse(data.meeting.manualNotes) : [];
      } catch (err) {
        console.error('Failed to parse manual notes', err);
      }
      setMeeting({ ...data.meeting, manualNodes: parsedManualNodes });
    } catch (error) {
      console.error('Could not save meeting', error);
      toast({ title: 'Failed to save changes', variant: 'destructive' });
    }
  };

  const deleteMeeting = async () => {
    if (typeof id !== 'string') return;
    try {
      const res = await fetch(`/api/meetings/${id}`, { method: 'DELETE' });
      const data = await res.json();
      if (!res.ok) {
        toast({ title: data.error || 'Failed to delete meeting', variant: 'destructive' });
        return;
      }
      toast({ title: 'Meeting Deleted' });
      router.push('/dashboard');
    } catch (error) {
      console.error('Failed to delete meeting', error);
      toast({ title: 'Failed to delete meeting', variant: 'destructive' });
    }
  };

  const downloadTranscript = () => {
    if (!meeting) return;

    const blob = new Blob([meeting.transcript], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    
    const fileName = `${meeting.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_transcript.txt`;
    
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  
  const handleDownloadPdf = () => {
    if (!meeting) return;
  
    // Construct a meeting object with the most up-to-date data from the state
    const currentMeetingData = {
      ...meeting,
      actionItems: isEditingActionItems ? editableActionItems : meeting.actionItems,
      manualNodes: (meeting.manualNodes || []).map(node =>
        node.id === editingNodeId ? { ...node, ...editableNode } : node
      ),
    };
  
    generateMeetingPdf(currentMeetingData);
  };

  // --- Action Item Handlers ---
  const handleActionItemChange = (id: string, newText: string) => {
    setEditableActionItems(prev => prev.map(item => item.id === id ? { ...item, text: newText } : item));
  };

  const handleAddNewActionItem = () => {
    if (newActionItemText.trim() !== '') {
      const newItem: ActionItem = { 
          id: crypto.randomUUID(), 
          text: newActionItemText.trim(),
          status: 'Pending',
          priority: 'Medium' 
      };
      setEditableActionItems([...editableActionItems, newItem]);
      setNewActionItemText('');
    }
  };

  const handleDeleteActionItem = (id: string) => {
    setEditableActionItems(editableActionItems.filter((item) => item.id !== id));
  };
  
  const handleSaveActionItems = () => {
    if (!meeting) return;
    const updatedMeeting = { ...meeting, actionItems: editableActionItems };
    saveMeeting(updatedMeeting);
    setIsEditingActionItems(false);
    toast({ title: "Action items updated." });
  };

  const handleCancelEditActionItems = () => {
    setEditableActionItems(meeting?.actionItems || []);
    setIsEditingActionItems(false);
  };

  const handleAssign = async (actionItemId: string, assignee: string) => {
    if (!meeting) return;
    const updatedActionItems = meeting.actionItems.map(item =>
      item.id === actionItemId ? { ...item, assignee } : item
    );
    const updatedMeeting = { ...meeting, actionItems: updatedActionItems };
    await saveMeeting(updatedMeeting);
    toast({ title: `Assigned to ${assignee}` });
  };

  const handleDueDateChange = async (actionItemId: string, date: string | undefined) => {
    if (!meeting) return;
    const updatedActionItems = meeting.actionItems.map(item =>
      item.id === actionItemId ? { ...item, dueDate: date } : item
    );
    const updatedMeeting = { ...meeting, actionItems: updatedActionItems };
    await saveMeeting(updatedMeeting);
    toast({ title: 'Due date updated' });
  };


  // --- Manual Note Handlers ---
  const handleAddNode = () => {
    if (!meeting) return;
    const newNode: ManualNode = {
      id: crypto.randomUUID(),
      title: 'New Note',
      content: '',
    };
    const updatedMeeting = { ...meeting, manualNodes: [...(meeting.manualNodes || []), newNode] };
    saveMeeting(updatedMeeting);
    setEditingNodeId(newNode.id);
    setEditableNode({ title: newNode.title, content: newNode.content });
  };

  const handleEditNode = (node: ManualNode) => {
    setEditingNodeId(node.id);
    setEditableNode({ title: node.title, content: node.content });
  };

  const handleSaveNode = (nodeId: string) => {
    if (!meeting) return;
    const updatedNodes = (meeting.manualNodes || []).map(node =>
      node.id === nodeId ? { ...node, ...editableNode } : node
    );
    const updatedMeeting = { ...meeting, manualNodes: updatedNodes };
    saveMeeting(updatedMeeting);
    setEditingNodeId(null);
    toast({ title: "Note saved." });
  };
  
  const handleDeleteNode = (nodeId: string) => {
    if (!meeting) return;
    const updatedNodes = (meeting.manualNodes || []).filter(node => node.id !== nodeId);
    const updatedMeeting = { ...meeting, manualNodes: updatedNodes };
    saveMeeting(updatedMeeting);
    toast({ title: "Note deleted." });
  };


  if (loading) {
    return <AppLayout><LoadingSkeleton /></AppLayout>;
  }

  if (!meeting) {
    return (
        <AppLayout>
            <Header />
            <main className="flex-1 p-4 md:p-8">
                <div className="max-w-4xl mx-auto text-center">
                    <h2 className="text-2xl font-bold mb-4">Meeting Not Found</h2>
                    <p className="text-muted-foreground">The meeting you are looking for does not exist or has been deleted.</p>
                     <Button variant="ghost" onClick={() => router.push('/dashboard')} className="mt-4">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Dashboard
                    </Button>
                </div>
            </main>
        </AppLayout>
    );
  }

  return (
    <AppLayout>
      <Header />
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-4xl mx-auto animate-fade-in-up">
           <Button variant="ghost" onClick={() => router.push('/dashboard')} className="mb-4 -ml-4">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Dashboard
          </Button>
          <div className="space-y-6">
            <Card>
              <CardHeader className="flex flex-row items-start justify-between space-y-0 pb-4">
                <div>
                  <CardTitle className="text-3xl font-headline">{meeting.title}</CardTitle>
                  <CardDescription>
                    Meeting from {new Date(meeting.createdAt).toLocaleString()}
                  </CardDescription>
                  {meeting.sentimentCategory && (
                    <p className="text-sm font-medium">Overall Sentiment: <span className={meeting.sentimentCategory === 'Positive' ? 'text-green-600' : meeting.sentimentCategory === 'Negative' ? 'text-red-600' : 'text-yellow-600'}>{meeting.sentimentCategory}</span> ({(meeting.sentimentScore ?? 0).toFixed(2)})</p>
                  )}
                </div>
                 <div className="flex gap-2">
                   <Button variant="outline" size="icon" onClick={handleDownloadPdf}>
                    <FileDown className="h-4 w-4" />
                    <span className="sr-only">Download PDF</span>
                  </Button>
                  <Button variant="outline" size="icon" onClick={() => router.push(`/meeting/${id}/edit`)}>
                    <Pencil className="h-4 w-4" />
                    <span className="sr-only">Edit</span>
                  </Button>
                  <AlertDialog>
                      <AlertDialogTrigger asChild>
                        <Button variant="destructive" size="icon">
                            <Trash2 className="h-4 w-4" />
                            <span className="sr-only">Delete</span>
                        </Button>
                      </AlertDialogTrigger>
                      <AlertDialogContent>
                        <AlertDialogHeader>
                          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                          <AlertDialogDescription>
                            This action cannot be undone. This will permanently delete this meeting and its data.
                          </AlertDialogDescription>
                        </AlertDialogHeader>
                        <AlertDialogFooter>
                          <AlertDialogCancel>Cancel</AlertDialogCancel>
                          <AlertDialogAction onClick={deleteMeeting}>Delete</AlertDialogAction>
                        </AlertDialogFooter>
                      </AlertDialogContent>
                    </AlertDialog>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  <span className="text-sm font-medium text-muted-foreground mr-2">Participants:</span>
                  {meeting.participants && meeting.participants.length > 0 ? (
                    meeting.participants.map((p) => (
                      <Badge key={p} variant="secondary">{p}</Badge>
                    ))
                  ) : (
                    <span className="text-sm text-muted-foreground">No participants listed.</span>
                  )}
                </div>

                <Separator className="my-6" />

                <div className="space-y-6">
                   <div>
                      <h3 className="text-xl font-semibold flex items-center gap-2 mb-4">
                        <FileText className="h-5 w-5 text-primary" />
                        Meeting Summary
                      </h3>
                      <p className="text-muted-foreground whitespace-pre-wrap">{meeting.summary}</p>
                    </div>

                  <div>
                     <div className="flex items-center justify-between mb-4">
                       <h3 className="text-xl font-semibold flex items-center gap-2">
                        <ListTodo className="h-5 w-5 text-primary" />
                        Action Items
                      </h3>
                      {!isEditingActionItems ? (
                         <Button variant="outline" size="sm" onClick={() => setIsEditingActionItems(true)}>
                          <Pencil className="mr-2 h-4 w-4" />
                          Edit
                        </Button>
                      ) : (
                        <div className="flex gap-2">
                           <Button variant="ghost" size="sm" onClick={handleCancelEditActionItems}>
                             Cancel
                           </Button>
                           <Button variant="default" size="sm" onClick={handleSaveActionItems}>
                             <Save className="mr-2 h-4 w-4" />
                             Save
                           </Button>
                        </div>
                      )}
                    </div>
                     <div>
                      {isEditingActionItems ? (
                          <div className="space-y-2">
                            {editableActionItems.map((item) => (
                               <div key={item.id} className="flex items-center gap-2">
                                  <Input 
                                    value={item.text}
                                    onChange={(e) => handleActionItemChange(item.id, e.target.value)}
                                    className="flex-grow"
                                  />
                                   <Button variant="destructive" size="icon" onClick={() => handleDeleteActionItem(item.id)}>
                                    <Trash2 className="h-4 w-4" />
                                  </Button>
                               </div>
                            ))}
                            <div className="flex items-center gap-2 pt-2">
                               <Input 
                                value={newActionItemText}
                                onChange={(e) => setNewActionItemText(e.target.value)}
                                placeholder="Add a new action item..."
                                onKeyDown={(e) => {
                                    if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleAddNewActionItem();
                                    }
                                }}
                               />
                                <Button size="icon" onClick={handleAddNewActionItem}>
                                  <Plus className="h-4 w-4" />
                                </Button>
                            </div>
                          </div>
                      ) : (
                         <ul className="space-y-3">
                          {meeting.actionItems && meeting.actionItems.length > 0 ? (
                              meeting.actionItems.map((item) => {
                                const assignee = item.assignee;
                                const dueDate = item.dueDate;
                                return (
                                  <li
                                    key={item.id}
                                    className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4 p-4 bg-secondary/30 dark:bg-secondary/10 rounded-lg"
                                  >
                                    <div className="flex items-start gap-3 flex-1">
                                       {assignee ? (
                                        <CheckCircle2 className="h-5 w-5 text-green-500 mt-0.5 shrink-0" />
                                      ) : (
                                        <ChevronRight className="h-5 w-5 text-muted-foreground mt-0.5 shrink-0" />
                                      )}
                                      <div className="flex-1">
                                        <p className="text-foreground leading-relaxed">{item.text}</p>
                                        {(assignee || dueDate) && (
                                          <div className="text-xs text-muted-foreground mt-1 space-y-0.5">
                                            {assignee && <div>Assigned to: {assignee}</div>}
                                            {dueDate && <div>Due: {new Date(dueDate).toLocaleDateString()}</div>}
                                          </div>
                                        )}
                                      </div>
                                    </div>
                                    <div className="flex items-center gap-2 pl-8 sm:pl-0 sm:self-center flex-wrap">
                                      <DatePicker 
                                        date={dueDate ? new Date(dueDate) : undefined}
                                        onDateChange={(d) => handleDueDateChange(item.id, d?.toISOString())}
                                      />
                                      <Select
                                        onValueChange={(value) => handleAssign(item.id, value)}
                                        value={assignee || ""}
                                        disabled={!meeting.participants || meeting.participants.length === 0}
                                      >
                                        <SelectTrigger className="w-[180px] bg-background text-xs h-8">
                                          <SelectValue placeholder="Assign to..." />
                                        </SelectTrigger>
                                        <SelectContent>
                                          {(meeting.participants || []).map((p) => (
                                            <SelectItem key={p} value={p}>
                                              {p}
                                            </SelectItem>
                                          ))}
                                        </SelectContent>
                                      </Select>
                                    </div>
                                  </li>
                                )
                              })
                          ) : (
                            <p className="text-muted-foreground text-sm italic pl-4">No action items were identified.</p>
                          )}
                        </ul>
                      )}
                    </div>
                  </div>

                   <Separator />

                    <div>
                        <div className="flex items-center justify-between mb-4">
                           <h3 className="text-xl font-semibold flex items-center gap-2">
                                <NotebookPen className="h-5 w-5 text-primary" />
                                Manual Notes
                            </h3>
                            <Button variant="outline" size="sm" onClick={handleAddNode}>
                                <Plus className="mr-2 h-4 w-4" />
                                Add Note
                            </Button>
                        </div>
                        <div className="space-y-4">
                        {(meeting.manualNodes || []).map(node => (
                            <Card key={node.id} className="bg-secondary/30">
                                {editingNodeId === node.id ? (
                                    <CardContent className="p-4 space-y-2">
                                        <Input 
                                            value={editableNode.title} 
                                            onChange={(e) => setEditableNode({...editableNode, title: e.target.value})}
                                            className="font-semibold"
                                        />
                                        <Textarea
                                            value={editableNode.content}
                                            onChange={(e) => setEditableNode({...editableNode, content: e.target.value})}
                                            className="h-24"
                                        />
                                        <div className="flex justify-end gap-2">
                                            <Button variant="ghost" size="sm" onClick={() => setEditingNodeId(null)}>Cancel</Button>
                                            <Button size="sm" onClick={() => handleSaveNode(node.id)}>Save</Button>
                                        </div>
                                    </CardContent>
                                ) : (
                                    <>
                                        <CardHeader className="flex flex-row justify-between items-start pb-2">
                                            <CardTitle className="text-lg">{node.title}</CardTitle>
                                            <div className="flex gap-2">
                                                 <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => handleEditNode(node)}>
                                                    <Pencil className="h-4 w-4" />
                                                </Button>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive">
                                                            <Trash2 className="h-4 w-4" />
                                                        </Button>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                        <AlertDialogTitle>Delete this note?</AlertDialogTitle>
                                                        <AlertDialogDescription>
                                                            This action cannot be undone. Are you sure you want to delete this note?
                                                        </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                        <AlertDialogAction onClick={() => handleDeleteNode(node.id)}>Delete</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </div>
                                        </CardHeader>
                                        <CardContent>
                                            <p className="text-muted-foreground whitespace-pre-wrap">{node.content || <span className="italic">No content. Click edit to add.</span>}</p>
                                        </CardContent>
                                    </>
                                )}
                            </Card>
                        ))}
                        {(meeting.manualNodes || []).length === 0 && (
                            <p className="text-muted-foreground text-sm italic pl-4">No manual notes added yet.</p>
                        )}
                        </div>
                    </div>
                  
                  <Accordion type="single" collapsible className="w-full">
                    <AccordionItem value="transcript">
                      <AccordionTrigger className="text-xl font-semibold flex items-center gap-2 hover:no-underline">
                        <FileText className="h-5 w-5 text-primary" />
                        Full Transcript
                      </AccordionTrigger>
                      <AccordionContent>
                         <div className="max-h-60 overflow-y-auto rounded-md border bg-secondary/30 p-4">
                           <p className="text-muted-foreground whitespace-pre-wrap">
                             {highlightSegments(meeting.transcript, meeting.negativeSegments || [])}
                           </p>
                         </div>
                         <Button variant="outline" size="sm" onClick={downloadTranscript} className="mt-4">
                          <Download className="mr-2 h-4 w-4" />
                           Download Transcript
                         </Button>
                      </AccordionContent>
                    </AccordionItem>
                  </Accordion>

                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </AppLayout>
  );
}

function LoadingSkeleton() {
  return (
    <div className="p-4 md:p-8 max-w-4xl mx-auto">
       <Skeleton className="h-8 w-40 mb-4" />
       <Card>
        <CardHeader>
          <Skeleton className="h-10 w-3/4" />
          <Skeleton className="h-5 w-1/2 mt-2" />
        </CardHeader>
        <CardContent className="space-y-6 pt-6">
            <Skeleton className="h-24 w-full" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-48 w-full" />
        </CardContent>
      </Card>
    </div>
  )
}
