import { useEffect } from "react"
import { zodResolver } from "@hookform/resolvers/zod"
import { useForm } from "react-hook-form"
import { useNavigate } from "react-router"
import { toast } from "sonner"
import { z } from "zod"

import { ChipPicker, PeoplePicker } from "@/components/dialogs/pickers"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { MEETING_TAGS } from "@/lib/constants"
import { isoDay } from "@/lib/dates"
import { uid } from "@/lib/id"
import { SELF_ID } from "@/data/people"
import { useData } from "@/store/data-context"
import { useOverlays } from "@/store/overlays-context"
import type { Meeting } from "@/types"

const meetingSchema = z.object({
  title: z.string().trim().min(2, "Name the meeting"),
  date: z.string().min(1, "Pick a date"),
  startTime: z.string().min(1, "Pick a time"),
  durationMin: z.coerce.number<number>().min(15, "At least 15 minutes").max(240, "Max 4 hours"),
  attendeeIds: z.array(z.string()).min(1, "Invite at least one person"),
  tags: z.array(z.string()),
  location: z.string(),
})

type MeetingFormValues = z.infer<typeof meetingSchema>

/** New-meeting dialog. Creates a starter transcript so the AI panel has material. */
export function MeetingDialog() {
  const { meetingDialogOpen, setMeetingDialogOpen } = useOverlays()
  const { addItem } = useData()
  const { data } = useData()
  const navigate = useNavigate()

  const form = useForm<MeetingFormValues>({
    resolver: zodResolver(meetingSchema),
    defaultValues: {
      title: "",
      date: isoDay(new Date()),
      startTime: "10:00",
      durationMin: 30,
      attendeeIds: [SELF_ID],
      tags: [],
      location: "Zoom",
    },
  })

  useEffect(() => {
    if (meetingDialogOpen) {
      form.reset({
        title: "",
        date: isoDay(new Date()),
        startTime: "10:00",
        durationMin: 30,
        attendeeIds: [SELF_ID],
        tags: [],
        location: "Zoom",
      })
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [meetingDialogOpen])

  const onSubmit = (values: MeetingFormValues) => {
    const id = uid("m")
    const organizer = values.attendeeIds[0] ?? SELF_ID
    const future = new Date(`${values.date}T${values.startTime}`) > new Date()
    const meeting: Meeting = {
      id,
      title: values.title.trim(),
      date: values.date,
      startTime: values.startTime,
      durationMin: values.durationMin,
      status: future ? "scheduled" : "processed",
      attendeeIds: values.attendeeIds,
      tags: values.tags,
      colorSlot: ((data.meetings.length % 8) + 1),
      location: values.location.trim() || "Zoom",
      notes: "",
      sections: future
        ? []
        : [
            {
              id: `${id}-sec-0`,
              title: "Notes",
              segments: [
                {
                  id: `${id}-seg-0`,
                  speakerId: organizer,
                  atSec: 30,
                  text: "Kick-off: goals for this session and who owns the recap.",
                  highlighted: false,
                  comments: [],
                },
                {
                  id: `${id}-seg-1`,
                  speakerId: values.attendeeIds[1] ?? organizer,
                  atSec: 95,
                  text: "Start capturing the discussion here — edit this line or add decisions and action items, and the AI summary will pick them up.",
                  highlighted: false,
                  comments: [],
                },
              ],
            },
          ],
      createdAt: new Date().toISOString(),
    }
    addItem("meetings", meeting, `Create meeting “${meeting.title}”`)
    setMeetingDialogOpen(false)
    toast.success(future ? "Meeting scheduled" : "Meeting created", { description: meeting.title })
    navigate(`/app/meetings/${id}`)
  }

  return (
    <Dialog open={meetingDialogOpen} onOpenChange={setMeetingDialogOpen}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>New meeting</DialogTitle>
          <DialogDescription>
            Past meetings get an editable starter transcript; future ones are scheduled.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="title"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Title</FormLabel>
                  <FormControl>
                    <Input placeholder="e.g. Pricing experiment review" autoFocus {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-3 gap-3">
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="startTime"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start</FormLabel>
                    <FormControl>
                      <Input type="time" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="durationMin"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Minutes</FormLabel>
                    <FormControl>
                      <Input type="number" min={15} max={240} step={15} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="location"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Location</FormLabel>
                  <FormControl>
                    <Input placeholder="Zoom, Boardroom…" {...field} />
                  </FormControl>
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="attendeeIds"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Attendees</FormLabel>
                  <FormControl>
                    <PeoplePicker people={data.people} value={field.value} onChange={field.onChange} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="tags"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Tags</FormLabel>
                  <FormControl>
                    <ChipPicker
                      options={MEETING_TAGS}
                      value={field.value}
                      onChange={field.onChange}
                      ariaLabel="Meeting tags"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <DialogFooter>
              <Button type="button" variant="ghost" onClick={() => setMeetingDialogOpen(false)}>
                Cancel
              </Button>
              <Button type="submit">Create meeting</Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
