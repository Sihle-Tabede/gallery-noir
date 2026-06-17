import { useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '../ui/dialog';
import { Button } from '../ui/button';
import { Input } from '../ui/input';
import { Label } from '../ui/label';
import { Textarea } from '../ui/textarea';
import { toast } from 'sonner';

export function InquiryDialog({
  itemTitle,
  itemMeta,
  triggerLabel = 'Inquire to buy',
  triggerClassName,
  triggerVariant = 'default',
}) {
  const [open, setOpen] = useState(false);

  function handleSubmit(e) {
    e.preventDefault();
    setOpen(false);
    toast.success('Inquiry sent', {
      description: `Thanks for your interest in "${itemTitle}". Mara will reply within 1–2 business days.`,
    });
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant={triggerVariant} className={triggerClassName}>
          {triggerLabel}
        </Button>
      </DialogTrigger>
      <DialogContent className="dialog__panel--compact">
        <DialogHeader>
          <DialogTitle>Inquire about {itemTitle}</DialogTitle>
          <DialogDescription>
            {itemMeta
              ? itemMeta
              : 'Send a quick message and the studio will get back to you with availability, shipping and payment details.'}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="stack stack--md">
          <div className="stack stack--xs">
            <Label htmlFor="inq-name">Name</Label>
            <Input id="inq-name" name="name" required placeholder="Your name" />
          </div>
          <div className="stack stack--xs">
            <Label htmlFor="inq-email">Email</Label>
            <Input
              id="inq-email"
              name="email"
              type="email"
              required
              placeholder="you@email.com"
            />
          </div>
          <div className="stack stack--xs">
            <Label htmlFor="inq-message">Message</Label>
            <Textarea
              id="inq-message"
              name="message"
              rows={3}
              placeholder={`I'm interested in "${itemTitle}". Is it still available?`}
            />
          </div>
          <Button type="submit" className="button--full">
            Send inquiry
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}