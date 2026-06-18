import { useState } from 'react'
import { toast } from 'sonner'
import { Mail, MapPin, AtSign, Clock } from 'lucide-react'
import { PageHeader } from '../../components/home/page-header'
import { Button } from '../../components/ui/button'
import { Input } from '../../components/ui/input'
import { Textarea } from '../../components/ui/textarea'
import { Label } from '../../components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '../../components/ui/select'

const details = [
  { icon: Mail, label: 'Email', value: 'studio@gallerynoir.art' },
  { icon: MapPin, label: 'Studio', value: 'KZN, Pongola — visits by appointment' },
  { icon: AtSign, label: 'Instagram', value: '@mncaerh_simelane' },
  { icon: Clock, label: 'Response time', value: 'Within 2–3 business days' },
]

export default function ContactPage() {
  const [topic, setTopic] = useState('')
  const [submitting, setSubmitting] = useState(false)

  function handleSubmit(e) {
    e.preventDefault()
    setSubmitting(true)
    setTimeout(() => {
      setSubmitting(false)
      e.target.reset()
      setTopic('')
      toast.success('Message sent', {
        description: "Thanks for reaching out — I'll get back to you soon.",
      })
    }, 700)
  }

  return (
    <div className="contact-page section">
      <PageHeader
        eyebrow="Contact"
        title="Start a conversation."
        description="Questions about a piece, a commission, wholesale, or press? Send a note and I'll personally reply."
      />

      <div className="container container--medium contact-page__layout">
        <div className="contact-page__info">
          <div className="contact-page__details">
            {details.map((d) => (
              <div key={d.label} className="contact-page__detail">
                <span className="contact-page__icon">
                  <d.icon className="icon" aria-hidden="true" />
                </span>
                <div>
                  <p className="contact-page__meta">{d.label}</p>
                  <p>{d.value}</p>
                </div>
              </div>
            ))}
          </div>
          <div className="contact-page__note">
            <h2 className="section-title" style={{ fontSize: '1.45rem' }}>
              Commissions
            </h2>
            <p className="about-page__body" style={{ marginTop: '0.65rem' }}>
              I take on a limited number of commissions each year. Tell me about the space,
              scale, and palette you have in mind and we&apos;ll take it from there.
            </p>
          </div>
        </div>

        <form
          onSubmit={handleSubmit}
          className="contact-page__form"
        >
          <div className="contact-page__row">
            <div className="contact-page__field">
              <Label htmlFor="name">Name</Label>
              <Input id="name" name="name" required placeholder="Your name" />
            </div>
            <div className="contact-page__field">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                required
                placeholder="you@email.com"
              />
            </div>
          </div>

          <div className="contact-page__field">
            <Label htmlFor="topic">What&apos;s this about?</Label>
            <Select value={topic} onValueChange={setTopic}>
              <SelectTrigger id="topic">
                <SelectValue placeholder="Choose a topic" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="purchase">Purchasing a piece</SelectItem>
                <SelectItem value="commission">Commission inquiry</SelectItem>
                <SelectItem value="merch">Merch / wholesale</SelectItem>
                <SelectItem value="press">Press / exhibition</SelectItem>
                <SelectItem value="other">Something else</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="contact-page__field">
            <Label htmlFor="message">Message</Label>
            <Textarea
              id="message"
              name="message"
              required
              rows={6}
              placeholder="Tell me what you have in mind..."
            />
          </div>

          <Button type="submit" size="lg" disabled={submitting}>
            {submitting ? 'Sending...' : 'Send message'}
          </Button>
        </form>
      </div>
    </div>
  )
}