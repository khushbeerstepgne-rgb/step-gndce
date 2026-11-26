"use client"

import { useState } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { Button } from "@/components/ui/button"
import Image from "next/image"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Checkbox } from "@/components/ui/checkbox"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Plus, X } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export interface FacultyProjectItem {
  title: string
  description: string
  imageUrl?: string
  isPersonal?: boolean
}

export interface FacultyFormData {
  name: string
  designation: string
  department: string
  email: string
  phone?: string
  photoUrl?: string
  imageFile?: File
  specialization?: string
  qualifications: string[]
  experience?: string
  bio?: string
  roleType: string
  teachingProvided: string[]
  expertise: string[]
  projectsDelivered: FacultyProjectItem[]
  teachesDiploma: boolean
  teachesTraining: boolean
  linkedIn?: string
  isActive: boolean
}

interface FacultyFormProps {
  initialData?: FacultyFormData
  onSubmit: (data: FacultyFormData) => Promise<void>
  isSubmitting: boolean
}

// Add this utility function at the top of your faculty-form.tsx file, after imports

/**
 * Converts a Google Drive link to thumbnail format for image display
 * @param url - Google Drive link (view or open format)
 * @param size - Image size (default: w160 for faculty card)
 * @returns Thumbnail URL or original URL if not a Google Drive link
 */
function convertDriveUrlToThumbnail(url: string, size: string = 'w160'): string {
  if (!url || typeof url !== 'string') return url;

  // Match Google Drive URLs and extract file ID
  const patterns = [
    /drive\.google\.com\/file\/d\/([a-zA-Z0-9_-]+)/,
    /drive\.google\.com\/open\?id=([a-zA-Z0-9_-]+)/,
    /drive\.google\.com\/uc\?id=([a-zA-Z0-9_-]+)/,
  ];

  for (const pattern of patterns) {
    const match = url.match(pattern);
    if (match && match[1]) {
      return `https://drive.google.com/thumbnail?id=${match[1]}&sz=${size}`;
    }
  }

  // If already in thumbnail format, update size if needed
  const thumbnailMatch = url.match(/drive\.google\.com\/thumbnail\?id=([a-zA-Z0-9_-]+)/);
  if (thumbnailMatch && thumbnailMatch[1]) {
    return `https://drive.google.com/thumbnail?id=${thumbnailMatch[1]}&sz=${size}`;
  }

  // Return original URL if not a Google Drive link
  return url;
}

const defaultValues: FacultyFormData = {
  name: "",
  designation: "",
  department: "",
  email: "",
  phone: "",
  photoUrl: "",
  specialization: "",
  qualifications: [],
  experience: "",
  bio: "",
  roleType: "FACULTY",
  teachingProvided: [],
  expertise: [],
  projectsDelivered: [],
  teachesDiploma: false,
  teachesTraining: false,
  linkedIn: "",
  isActive: true,
}

export function FacultyForm({ initialData, onSubmit, isSubmitting }: FacultyFormProps) {
  const [useImageUpload, setUseImageUpload] = useState(false)
  const [imagePreview, setImagePreview] = useState<string | null>(initialData?.photoUrl || null)
  
  const form = useForm<FacultyFormData>({
    defaultValues: initialData || defaultValues,
    mode: "onChange",
  })

  const { fields: qualificationFields, append: appendQualification, remove: removeQualification } = useFieldArray({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    control: form.control as any,
    name: "qualifications",
  })

  const { fields: teachingFields, append: appendTeaching, remove: removeTeaching } = useFieldArray({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    control: form.control as any,
    name: "teachingProvided",
  })

  const { fields: expertiseFields, append: appendExpertise, remove: removeExpertise } = useFieldArray({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    control: form.control as any,
    name: "expertise",
  })

  const { fields: projectFields, append: appendProject, remove: removeProject } = useFieldArray({
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    control: form.control as any,
    name: "projectsDelivered",
  })

  const handleFormSubmit = (data: FacultyFormData) => {
    // Sanitize data so no empty bullets or checkpoints appear
    const cleanData: FacultyFormData = {
      ...data,
      qualifications: (data.qualifications || []).filter((q) => typeof q === "string" && q.trim().length > 0),
      teachingProvided: (data.teachingProvided || []).filter((t) => typeof t === "string" && t.trim().length > 0),
      expertise: (data.expertise || []).filter((e) => typeof e === "string" && e.trim().length > 0),
      projectsDelivered: (data.projectsDelivered || []).filter((p) => p && p.title && p.title.trim().length > 0),
    }
    return onSubmit(cleanData)
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-6">
        {/* Basic Information */}
        <Card>
          <CardHeader>
            <CardTitle>Basic Information</CardTitle>
            <CardDescription>
              Enter the basic details of the faculty member
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Dr. John Doe" {...field} required />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="designation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Designation *</FormLabel>
                    <FormControl>
                      <Input placeholder="Assistant Professor" {...field} required />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="department"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Department *</FormLabel>
                    <FormControl>
                      <Input placeholder="Computer Science" {...field} required />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="roleType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Profile Role *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value || "FACULTY"}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select profile type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="FACULTY">Faculty Member</SelectItem>
                        <SelectItem value="STAFF">Administrative Staff</SelectItem>
                        <SelectItem value="TRAINER">Trainer / Instructor</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormDescription>Select whether this profile is Faculty, Staff, or Trainer</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="specialization"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Specialization</FormLabel>
                    <FormControl>
                      <Input placeholder="Web Development, Data Science" {...field} />
                    </FormControl>
                    <FormDescription>
                      Main areas of expertise (comma-separated)
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email *</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="john.doe@stepgndec.in" {...field} required />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="phone"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone</FormLabel>
                    <FormControl>
                      <Input placeholder="+91 9876543210" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <FormLabel>Faculty Photo</FormLabel>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setUseImageUpload(!useImageUpload)
                      setImagePreview(null)
                      form.setValue('photoUrl', '')
                      form.setValue('imageFile', undefined)
                    }}
                  >
                    {useImageUpload ? 'Use URL Instead' : 'Upload Image'}
                  </Button>
                </div>

                {useImageUpload ? (
                  <div className="space-y-2">
                    <Input
                      type="file"
                      accept="image/*"
                      onChange={(e) => {
                        const file = e.target.files?.[0]
                        if (file) {
                          form.setValue('imageFile', file)
                          form.setValue('photoUrl', '')
                          const reader = new FileReader()
                          reader.onloadend = () => {
                            setImagePreview(reader.result as string)
                          }
                          reader.readAsDataURL(file)
                        }
                      }}
                    />
                    <FormDescription>
                      Upload an image file (will be saved to public/images folder)
                    </FormDescription>
                  </div>
                ) : (
                  <FormField
                    control={form.control}
                    name="photoUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <Input 
                            placeholder="https://example.com/photo.jpg" 
                            {...field}
                            onChange={(e) => {
                              const convertedUrl = convertDriveUrlToThumbnail(e.target.value);
                              field.onChange(convertedUrl);
                              setImagePreview(convertedUrl);
                              form.setValue('imageFile', undefined)
                            }}
                          />
                        </FormControl>
                        <FormDescription>
                          External link (Google Drive, etc.)
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {imagePreview && (
                  <div className="mt-2 relative w-32 h-32">
                    <Image
                      src={imagePreview}
                      alt="Preview"
                      width={128}
                      height={128}
                      className="object-cover rounded-lg border"
                      unoptimized={useImageUpload}
                    />
                  </div>
                )}
              </div>

              <FormField
                control={form.control}
                name="linkedIn"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>LinkedIn Profile</FormLabel>
                    <FormControl>
                      <Input placeholder="https://linkedin.com/in/username" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <FormField
              control={form.control}
              name="experience"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Years of Experience</FormLabel>
                  <FormControl>
                    <Input placeholder="10 years" {...field} />
                  </FormControl>
                  <FormDescription>
                    Total years of teaching/industry experience
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Biography */}
        <Card>
          <CardHeader>
            <CardTitle>Biography</CardTitle>
            <CardDescription>
              Provide a detailed biography of the faculty member
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="bio"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bio</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Write a comprehensive biography..."
                      className="min-h-[150px]"
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>
                    A brief introduction about the faculty member's background and expertise
                  </FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Qualifications */}
        <Card>
          <CardHeader>
            <CardTitle>Educational Qualifications</CardTitle>
            <CardDescription>
              Add academic qualifications and certifications
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {qualificationFields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-2">
                <FormField
                  control={form.control}
                  name={`qualifications.${index}`}
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input placeholder="Ph.D. in Computer Science from IIT Delhi" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeQualification(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => appendQualification("")}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Qualification
            </Button>
          </CardContent>
        </Card>

        {/* Teaching Provided */}
        <Card>
          <CardHeader>
            <CardTitle>Teaching Provided</CardTitle>
            <CardDescription>
              Specify subjects, courses, modules, or topics taught by this member
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {teachingFields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-2">
                <FormField
                  control={form.control}
                  name={`teachingProvided.${index}`}
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input placeholder="e.g. Full-Stack Web Development, Data Structures, Python" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeTeaching(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => appendTeaching("")}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Subject / Topic
            </Button>
          </CardContent>
        </Card>

        {/* Areas of Expertise */}
        <Card>
          <CardHeader>
            <CardTitle>Areas of Expertise</CardTitle>
            <CardDescription>
              Key professional skills, technologies, and specialist knowledge
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {expertiseFields.map((field, index) => (
              <div key={field.id} className="flex items-center gap-2">
                <FormField
                  control={form.control}
                  name={`expertise.${index}`}
                  render={({ field }) => (
                    <FormItem className="flex-1">
                      <FormControl>
                        <Input placeholder="e.g. Cloud Architecture, React/Next.js, Machine Learning, Embedded Systems" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  onClick={() => removeExpertise(index)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            ))}
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => appendExpertise("")}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Skill / Expertise
            </Button>
          </CardContent>
        </Card>

        {/* Projects Delivered */}
        <Card>
          <CardHeader>
            <CardTitle>Projects Delivered</CardTitle>
            <CardDescription>
              Personal projects completed or student projects guided with descriptions
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            {projectFields.map((field, index) => (
              <div key={field.id} className="p-4 border rounded-lg space-y-4 relative bg-muted/20">
                <div className="flex justify-between items-center">
                  <span className="font-semibold text-sm">Project #{index + 1}</span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() => removeProject(index)}
                    className="text-destructive hover:text-destructive"
                  >
                    <X className="h-4 w-4 mr-1" /> Remove
                  </Button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name={`projectsDelivered.${index}.title`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Project Title *</FormLabel>
                        <FormControl>
                          <Input placeholder="e.g. Smart IoT Agriculture System" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name={`projectsDelivered.${index}.isPersonal`}
                    render={({ field }) => (
                      <FormItem className="flex flex-row items-center justify-between rounded-lg border p-3 mt-6">
                        <div className="space-y-0.5">
                          <FormLabel className="text-sm">Personal Project</FormLabel>
                          <FormDescription className="text-xs">
                            Turn off if this was a student project guided
                          </FormDescription>
                        </div>
                        <FormControl>
                          <Checkbox
                            checked={field.value}
                            onCheckedChange={field.onChange}
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name={`projectsDelivered.${index}.description`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description</FormLabel>
                      <FormControl>
                        <Textarea placeholder="Brief project summary, deliverables, and outcomes..." rows={2} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name={`projectsDelivered.${index}.imageUrl`}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Image / Link (optional)</FormLabel>
                      <FormControl>
                        <Input placeholder="https://..." {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => appendProject({ title: "", description: "", isPersonal: true, imageUrl: "" })}
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Project Delivered
            </Button>
          </CardContent>
        </Card>

        {/* Teaching Assignments */}
        <Card>
          <CardHeader>
            <CardTitle>Teaching Assignments</CardTitle>
            <CardDescription>
              Select the programs this faculty member teaches
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <FormField
              control={form.control}
              name="teachesDiploma"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Diploma Programs</FormLabel>
                    <FormDescription>
                      This faculty member teaches in diploma programs
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="teachesTraining"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Industrial Training Programs</FormLabel>
                    <FormDescription>
                      This faculty member conducts industrial training programs
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Status */}
        <Card>
          <CardHeader>
            <CardTitle>Status</CardTitle>
            <CardDescription>
              Control the visibility of this faculty member
            </CardDescription>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="isActive"
              render={({ field }) => (
                <FormItem className="flex flex-row items-start space-x-3 space-y-0">
                  <FormControl>
                    <Checkbox
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  </FormControl>
                  <div className="space-y-1 leading-none">
                    <FormLabel>Active</FormLabel>
                    <FormDescription>
                      Show this faculty member on the public website
                    </FormDescription>
                  </div>
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end gap-4">
          <Button type="button" variant="outline" asChild>
            <a href="/admin/faculty">Cancel</a>
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? "Saving..." : initialData ? "Update Faculty" : "Create Faculty"}
          </Button>
        </div>
      </form>
    </Form>
  )
}
