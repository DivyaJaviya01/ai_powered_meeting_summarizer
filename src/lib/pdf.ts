
import type { Meeting } from '@/app/types';
import jsPDF from 'jspdf';
import 'jspdf-autotable';

// Extend the jsPDF type to include autoTable
interface jsPDFWithAutoTable extends jsPDF {
  autoTable: (options: any) => jsPDF;
}

export function generateMeetingPdf(meeting: Meeting) {
  const doc = new jsPDF() as jsPDFWithAutoTable;
  const page_width = doc.internal.pageSize.getWidth();
  const page_height = doc.internal.pageSize.getHeight();
  const margin = 15;
  let y_pos = 20;

  const checkPageBreak = (spaceNeeded: number) => {
    if (y_pos + spaceNeeded > page_height - margin) {
      doc.addPage();
      y_pos = margin;
    }
  };

  // Title
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text(meeting.title, page_width / 2, y_pos, { align: 'center' });
  y_pos += 10;
  
  // Date
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100);
  doc.text(new Date(meeting.createdAt).toLocaleString(), page_width / 2, y_pos, { align: 'center' });
  y_pos += 15;
  
  // Participants
  if(meeting.participants && meeting.participants.length > 0) {
      checkPageBreak(20);
      doc.setFontSize(12);
      doc.setFont('helvetica', 'bold');
      doc.setTextColor(0);
      doc.text("Participants", margin, y_pos);
      y_pos += 6;

      doc.setFontSize(11);
      doc.setFont('helvetica', 'normal');
      doc.text(meeting.participants.join(', '), margin, y_pos);
      y_pos += 10;
  }

  // Summary
  checkPageBreak(20);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text("Meeting Summary", margin, y_pos);
  y_pos += 8;

  doc.setFontSize(11);
  doc.setFont('helvetica', 'normal');
  const summaryLines = doc.splitTextToSize(meeting.summary, page_width - margin * 2);
  checkPageBreak(summaryLines.length * 5 + 10);
  doc.text(summaryLines, margin, y_pos);
  y_pos += summaryLines.length * 5 + 10;
  
  // Action Items
  if (meeting.actionItems && meeting.actionItems.length > 0) {
      checkPageBreak(30);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text("Action Items", margin, y_pos);
      y_pos += 8;

      doc.autoTable({
          startY: y_pos,
          head: [['Task', 'Assignee', 'Due Date', 'Status', 'Priority']],
          body: meeting.actionItems.map(item => [
              item.text,
              meeting.assignments?.[item.id] || 'N/A',
              meeting.dueDates?.[item.id] ? new Date(meeting.dueDates[item.id]).toLocaleDateString() : 'N/A',
              item.status || 'Pending',
              item.priority || 'Medium',
          ]),
          theme: 'striped',
          headStyles: { fillColor: [41, 128, 185] }, // A shade of blue
          styles: { fontSize: 10, cellPadding: 2 },
          columnStyles: { 0: { cellWidth: 'auto' } },
          didDrawPage: (data: any) => {
              y_pos = data.cursor.y + 10;
          },
          // This will be called after the table is drawn, and we get the final y_pos
          didParseCell: (data: any) => {
            if (data.table.finalY) {
              y_pos = data.table.finalY + 10;
            }
          }
      });
  } else {
      y_pos += 10; // add some space if no action items
  }

  // Manual Notes
  if (meeting.manualNodes && meeting.manualNodes.length > 0) {
      checkPageBreak(20);
      doc.setFontSize(14);
      doc.setFont('helvetica', 'bold');
      doc.text("Manual Notes", margin, y_pos);
      y_pos += 10;

      meeting.manualNodes.forEach(node => {
          checkPageBreak(20 + (node.content.length / 50) * 5);
          doc.setFontSize(12);
          doc.setFont('helvetica', 'bold');
          doc.text(node.title, margin, y_pos);
          y_pos += 7;

          doc.setFontSize(11);
          doc.setFont('helvetica', 'normal');
          const contentLines = doc.splitTextToSize(node.content, page_width - margin * 2);
          doc.text(contentLines, margin, y_pos);
          y_pos += contentLines.length * 5 + 10;
      });
  }
  
  // Full Transcript
  if (meeting.transcript) {
    checkPageBreak(20);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text("Full Transcript", margin, y_pos);
    y_pos += 10;

    doc.setFontSize(10);
    doc.setFont('helvetica', 'normal');
    const transcriptLines = doc.splitTextToSize(meeting.transcript, page_width - margin * 2);
    
    // We need to loop through lines and add pages manually
    transcriptLines.forEach((line: string) => {
        checkPageBreak(5); // 5 is line height
        doc.text(line, margin, y_pos);
        y_pos += 5;
    });
  }


  const fileName = `${meeting.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_report.pdf`;
  doc.save(fileName);
}
