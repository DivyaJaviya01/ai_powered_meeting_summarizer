
"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { DatePicker } from './ui/date-picker';
import { CheckCircle2, FileText, ListTodo, Pencil, Save, Trash2, Plus, ArrowRight, ChevronRight } from "lucide-react";
import { useRouter } from 'next/navigation';
import type { ActionItem } from '@/app/types';
import { Separator } from './ui/separator';

type MeetingResultsProps = {
  analysisResult: {
    summary: string;
    actionItems: ActionItem[];
    transcript: string;
    title: string;
    sentimentScore?: number;
    sentimentCategory?: 'Positive' | 'Neutral' | 'Negative';
    negativeSegments?: string[];
  } | null;
  participants: string[];
  assignments: Record<string, string>;
  dueDates: Record<string, string>;
  handleAssign: (actionItemId: string, assignee: string) => void;
  handleDueDateChange: (actionItemId: string, dueDate: string | undefined) => void;
  isLoading: boolean;
  isEditingActionItems: boolean;
  setIsEditingActionItems: (isEditing: boolean) => void;
  onSaveActionItems: (newActionItems: ActionItem[]) => void;
  onSaveMeeting: () => void;
};

export function MeetingResults({
  analysisResult,
  participants,
  assignments,
  dueDates,
  handleAssign,
  handleDueDateChange,
  isLoading,
  isEditingActionItems,
  setIsEditingActionItems,
  onSaveActionItems,
  onSaveMeeting
}: MeetingResultsProps) {
  const router = useRouter();
  const [editableActionItems, setEditableActionItems] = useState<ActionItem[]>([]);
  const [newActionItemText, setNewActionItemText] = useState('');
  const [isSaved, setIsSaved] = useState(false);

  useEffect(() => {
    if (analysisResult) {
      setEditableActionItems(analysisResult.actionItems);
    }
  }, [analysisResult]);
  
  const handleActionItemTextChange = (id: string, newText: string) => {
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

  const handleCancelEditActionItems = () => {
    if (analysisResult) {
      setEditableActionItems(analysisResult.actionItems || []);
    }
    setIsEditingActionItems(false);
  };

  const handleSaveAndNavigate = () => {
    onSaveMeeting();
    setIsSaved(true);
    router.push('/dashboard');
  };

  if (isLoading) {
    return <LoadingSkeleton />;
  }

  if (!analysisResult) {
    return null;
  }

  const { summary, actionItems, title, sentimentScore, sentimentCategory, negativeSegments } = analysisResult;
  const highlightSegments = (text: string): JSX.Element => {
    if (!negativeSegments || negativeSegments.length === 0) return <>{text}</>;
    let highlighted = text;
    negativeSegments.forEach(seg => {
      if (!seg) return;
      const escaped = seg.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const regex = new RegExp(escaped, 'gi');
      highlighted = highlighted.replace(regex, match => `@@HL@@${match}@@END@@`);
    });
    const parts = highlighted.split(/@@HL@@|@@END@@/g);
    return (
      <>
        {parts.map((part, idx) =>
          negativeSegments.includes(part) || part.match(/^\s*$/) ? (
            <span key={idx} className="text-red-600 font-semibold">{part}</span>
          ) : (
            part
          )
        )}
      </>
    );
  };


  return (
    <Card>
      <CardHeader>
        <CardTitle>Analysis Results for: {title}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-8">
        {summary && (
          <div className="space-y-4">
            <h3 className="text-xl font-semibold flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              Meeting Summary
            </h3>
            {sentimentCategory && (
              <p className="text-sm font-medium">Overall Sentiment: <span className={sentimentCategory === 'Positive' ? 'text-green-600' : sentimentCategory === 'Negative' ? 'text-red-600' : 'text-yellow-600'}>{sentimentCategory}</span> ({(sentimentScore ?? 0).toFixed(2)})</p>
            )}
            <p className="text-muted-foreground whitespace-pre-wrap">
              {highlightSegments(summary)}
            </p>
          </div>
        )}

        <Separator />

        {actionItems && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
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
                   <Button variant="default" size="sm" onClick={() => onSaveActionItems(editableActionItems)}>
                     <Save className="mr-2 h-4 w-4" />
                     Save
                   </Button>
                </div>
              )}
            </div>

             <div>
             {isEditingActionItems ? (
                 <div className="space-y-2">
                    {editableActionItems.map((item, idx) => (
                       <div key={item.id || `${item.text}-${idx}`} className="flex items-center gap-2">
                          <Input 
                            value={item.text}
                            onChange={(e) => handleActionItemTextChange(item.id, e.target.value)}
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
                  {analysisResult.actionItems.map((item, idx) => {
                     const assignee = assignments[item.id];
                     const dueDate = dueDates[item.id];
                     const key = item.id || `${item.text}-${idx}`;
                     return (
                      <li
                        key={key}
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
                            disabled={!participants || participants.length === 0}
                          >
                            <SelectTrigger className="w-[180px] bg-background text-xs h-8">
                              <SelectValue placeholder="Assign to..." />
                            </SelectTrigger>
                            <SelectContent>
                              {participants.map((p, idx) => (
                                <SelectItem key={p || idx} value={p}>
                                  {p}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        </div>
                      </li>
                    )
                  })}
                  {analysisResult.actionItems.length === 0 && (
                    <p className="text-muted-foreground text-sm italic pl-4">No action items were identified.</p>
                  )}
                </ul>
              )}
            </div>
          </div>
        )}
      </CardContent>
      <CardFooter className="justify-center">
         <Button size="lg" onClick={handleSaveAndNavigate} disabled={isSaved}>
          {isSaved ? (
            <>
              <CheckCircle2 className="mr-2 h-5 w-5" />
              Saved to Dashboard
            </>
          ) : (
            <>
              Save to Dashboard
              <ArrowRight className="ml-2 h-5 w-5" />
            </>
          )}
        </Button>
      </CardFooter>
    </Card>
  );
}

function LoadingSkeleton() {
  return (
     <Card>
        <CardHeader>
            <Skeleton className="h-8 w-3/4" />
        </CardHeader>
        <CardContent className="space-y-8">
            <div className="space-y-4">
                <Skeleton className="h-6 w-48" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
            </div>
            <Separator />
            <div className="space-y-4">
                 <Skeleton className="h-6 w-40" />
                 <div className="space-y-4">
                    <div className="flex items-center justify-between gap-2 p-4 border rounded-lg">
                        <Skeleton className="h-6 flex-grow" />
                        <div className="flex gap-2">
                           <Skeleton className="h-8 w-24" />
                           <Skeleton className="h-8 w-32" />
                        </div>
                    </div>
                     <div className="flex items-center justify-between gap-2 p-4 border rounded-lg">
                        <Skeleton className="h-6 flex-grow" />
                        <div className="flex gap-2">
                           <Skeleton className="h-8 w-24" />
                           <Skeleton className="h-8 w-32" />
                        </div>
                    </div>
                </div>
            </div>
        </CardContent>
        <CardFooter className="justify-center">
             <Skeleton className="h-12 w-48" />
        </CardFooter>
     </Card>
  )
}
