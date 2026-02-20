import { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  MessageCircle, 
  Mail, 
  Download, 
  Share2, 
  FileText,
  Receipt,
  CreditCard,
  FileSpreadsheet
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger 
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { FadeIn } from '@/components/animations';

interface Document {
  id: string;
  type: 'invoice' | 'quote' | 'creditnote' | 'report';
  number: string;
  customerName: string;
  amount: number;
  date: Date;
  status: 'sent' | 'draft' | 'paid';
}

interface SharingProps {
  document: Document;
  onClose: () => void;
}

const WhatsAppShare = ({ document, onClose }: SharingProps) => {
  const [phoneNumber, setPhoneNumber] = useState('');
  const [message, setMessage] = useState(
    `Dear Customer,\n\nPlease find attached your ${document.type} ${document.number} for AED ${document.amount.toLocaleString()}.\n\nThank you for your business!\n\nSAQR Inventory Software`
  );

  const handleWhatsAppShare = () => {
    const whatsappUrl = `https://wa.me/${phoneNumber.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Customer Phone Number</label>
        <Input
          placeholder="+971 50 123 4567"
          value={phoneNumber}
          onChange={(e) => setPhoneNumber(e.target.value)}
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-2">Message</label>
        <textarea
          className="w-full p-2 border rounded-md"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button 
          onClick={handleWhatsAppShare}
          className="bg-green-500 hover:bg-green-600 gap-2"
          disabled={!phoneNumber}
        >
          <MessageCircle className="w-4 h-4" />
          Send via WhatsApp
        </Button>
      </div>
    </div>
  );
};

const EmailShare = ({ document, onClose }: SharingProps) => {
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState(`${document.type.toUpperCase()} ${document.number} - SAQR Inventory`);
  const [message, setMessage] = useState(
    `Dear Customer,\n\nPlease find attached your ${document.type} ${document.number} for AED ${document.amount.toLocaleString()}.\n\nThank you for your business!\n\nBest regards,\nSAQR Inventory Software`
  );

  const handleEmailShare = () => {
    const mailtoUrl = `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
    window.open(mailtoUrl, '_blank');
  };

  return (
    <div className="space-y-4">
      <div>
        <label className="block text-sm font-medium mb-2">Customer Email</label>
        <Input
          type="email"
          placeholder="customer@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-2">Subject</label>
        <Input
          value={subject}
          onChange={(e) => setSubject(e.target.value)}
        />
      </div>
      
      <div>
        <label className="block text-sm font-medium mb-2">Message</label>
        <textarea
          className="w-full p-2 border rounded-md"
          rows={4}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
        />
      </div>

      <div className="flex justify-end gap-2">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button 
          onClick={handleEmailShare}
          className="gap-2"
          disabled={!email}
        >
          <Mail className="w-4 h-4" />
          Send Email
        </Button>
      </div>
    </div>
  );
};

export const DocumentSharingButton = ({ document }: { document: Document }) => {
  const [isWhatsAppOpen, setIsWhatsAppOpen] = useState(false);
  const [isEmailOpen, setIsEmailOpen] = useState(false);

  const getDocumentIcon = (type: string) => {
    switch (type) {
      case 'invoice': return <Receipt className="w-4 h-4" />;
      case 'quote': return <FileText className="w-4 h-4" />;
      case 'creditnote': return <CreditCard className="w-4 h-4" />;
      case 'report': return <FileSpreadsheet className="w-4 h-4" />;
      default: return <FileText className="w-4 h-4" />;
    }
  };

  const getDocumentColor = (type: string) => {
    switch (type) {
      case 'invoice': return 'bg-blue-100 text-blue-800';
      case 'quote': return 'bg-green-100 text-green-800';
      case 'creditnote': return 'bg-orange-100 text-orange-800';
      case 'report': return 'bg-purple-100 text-purple-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Dialog open={isWhatsAppOpen} onOpenChange={setIsWhatsAppOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <MessageCircle className="w-4 h-4 text-green-600" />
            WhatsApp
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share via WhatsApp</DialogTitle>
          </DialogHeader>
          <WhatsAppShare 
            document={document} 
            onClose={() => setIsWhatsAppOpen(false)} 
          />
        </DialogContent>
      </Dialog>

      <Dialog open={isEmailOpen} onOpenChange={setIsEmailOpen}>
        <DialogTrigger asChild>
          <Button variant="outline" size="sm" className="gap-2">
            <Mail className="w-4 h-4 text-blue-600" />
            Email
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Share via Email</DialogTitle>
          </DialogHeader>
          <EmailShare 
            document={document} 
            onClose={() => setIsEmailOpen(false)} 
          />
        </DialogContent>
      </Dialog>

      <Button variant="outline" size="sm" className="gap-2">
        <Download className="w-4 h-4" />
        Download
      </Button>
    </div>
  );
};

export const DocumentSharingPanel = () => {
  const [documents] = useState<Document[]>([
    {
      id: '1',
      type: 'invoice',
      number: 'INV-2024-001',
      customerName: 'ABC Trading LLC',
      amount: 5250,
      date: new Date('2024-01-15'),
      status: 'sent'
    },
    {
      id: '2',
      type: 'quote',
      number: 'QUO-2024-001',
      customerName: 'XYZ Electronics',
      amount: 3500,
      date: new Date('2024-01-16'),
      status: 'draft'
    },
    {
      id: '3',
      type: 'creditnote',
      number: 'CN-2024-001',
      customerName: 'Global Solutions',
      amount: 750,
      date: new Date('2024-01-17'),
      status: 'sent'
    }
  ]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'sent': return 'bg-green-100 text-green-800';
      case 'draft': return 'bg-gray-100 text-gray-800';
      case 'paid': return 'bg-blue-100 text-blue-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <FadeIn>
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share2 className="h-5 w-5" />
            Document Sharing Center
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {documents.map((doc, index) => (
              <motion.div
                key={doc.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex items-center justify-between p-4 border rounded-lg"
              >
                <div className="flex items-center gap-4">
                  <div className="p-2 rounded-full bg-gray-100">
                    {doc.type === 'invoice' && <Receipt className="w-5 h-5 text-blue-600" />}
                    {doc.type === 'quote' && <FileText className="w-5 h-5 text-green-600" />}
                    {doc.type === 'creditnote' && <CreditCard className="w-5 h-5 text-orange-600" />}
                  </div>
                  <div>
                    <h3 className="font-semibold">{doc.number}</h3>
                    <p className="text-sm text-muted-foreground">{doc.customerName}</p>
                    <p className="text-sm text-muted-foreground">{doc.date.toLocaleDateString()}</p>
                  </div>
                </div>
                
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="font-semibold">AED {doc.amount.toLocaleString()}</p>
                    <Badge className={getStatusColor(doc.status)}>
                      {doc.status}
                    </Badge>
                  </div>
                  
                  <DocumentSharingButton document={doc} />
                </div>
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </FadeIn>
  );
};

export default DocumentSharingPanel;
