"use client";

import * as React from 'react';
import { useFormState, useFormStatus } from 'react-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { BedDouble, FileText, Hospital, Loader2, ShieldAlert } from 'lucide-react';

import { generateReportAction, type AnalyzerState } from '@/lib/actions';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import ReportDisplay from '@/components/report-display';
import MapDisplay from '@/components/map-display';
import { Skeleton } from '@/components/ui/skeleton';

const FormSchema = z.object({
  totalBeds: z.coerce.number().min(1, "Total beds must be at least 1."),
  occupiedBeds: z.coerce.number().min(0, "Occupied beds must be a positive number."),
  hospitalLocation: z.string().min(3, "Hospital location must be at least 3 characters."),
  healthcareDemands: z.string().min(10, "Please describe the healthcare demands (min 10 characters)."),
  ongoingEmergencies: z.string().min(10, "Please describe ongoing emergencies (min 10 characters)."),
}).refine(data => data.occupiedBeds <= data.totalBeds, {
  message: "Occupied beds cannot be greater than total beds.",
  path: ["occupiedBeds"],
});

function SubmitButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" className="w-full" disabled={pending}>
      {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      Generate Report
    </Button>
  );
}

const ReportSkeleton = () => (
  <Card>
    <CardHeader>
      <Skeleton className="h-8 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
    </CardHeader>
    <CardContent className="space-y-6">
      <div className="space-y-2">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-1/3" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/6" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-1/4" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-2/3" />
      </div>
    </CardContent>
  </Card>
);

const MapSkeleton = () => (
    <Card>
        <CardHeader>
             <Skeleton className="h-6 w-1/2" />
        </CardHeader>
        <CardContent>
            <Skeleton className="aspect-video w-full" />
        </CardContent>
    </Card>
)

export default function AnalyzerPage() {
  const { toast } = useToast();
  const initialState: AnalyzerState = {};
  const [state, formAction] = useFormState(generateReportAction, initialState);
  const { pending } = useFormStatus();

  const form = useForm<z.infer<typeof FormSchema>>({
    resolver: zodResolver(FormSchema),
    defaultValues: {
      totalBeds: 100,
      occupiedBeds: 75,
      hospitalLocation: "City General Hospital, New York",
      healthcareDemands: "Standard seasonal flu and minor injuries.",
      ongoingEmergencies: "None at the moment.",
    },
  });
  
  const totalBeds = form.watch('totalBeds');
  const occupiedBeds = form.watch('occupiedBeds');
  const availableBeds = React.useMemo(() => {
    const total = Number(totalBeds) || 0;
    const occupied = Number(occupiedBeds) || 0;
    if (total < 0 || occupied < 0 || occupied > total) return 'Invalid Input';
    return total - occupied;
  }, [totalBeds, occupiedBeds]);


  React.useEffect(() => {
    if (state?.error) {
      toast({
        variant: "destructive",
        title: "Error",
        description: state.error,
      });
    }
  }, [state, toast]);

  return (
    <div className="grid grid-cols-1 gap-8 lg:grid-cols-5 lg:items-start">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Bed Availability Analysis</CardTitle>
          <CardDescription>Enter the data below to generate an AI-powered report.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form action={formAction} className="space-y-6">
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <FormField
                  control={form.control}
                  name="totalBeds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center"><BedDouble className="mr-2 h-4 w-4" />Total Beds</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="occupiedBeds"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="flex items-center"><BedDouble className="mr-2 h-4 w-4 text-destructive" />Occupied Beds</FormLabel>
                      <FormControl><Input type="number" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
               <Card className="bg-secondary/50">
                <CardContent className="p-4">
                    <p className="text-sm font-medium text-secondary-foreground">Available Beds: <span className="text-lg font-bold text-primary">{availableBeds}</span></p>
                </CardContent>
              </Card>
              <FormField
                control={form.control}
                name="hospitalLocation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center"><Hospital className="mr-2 h-4 w-4" />Hospital Location</FormLabel>
                    <FormControl><Input placeholder="e.g., 123 Main St, Anytown, USA" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="healthcareDemands"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center"><FileText className="mr-2 h-4 w-4" />Current Healthcare Demands</FormLabel>
                    <FormControl><Textarea {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="ongoingEmergencies"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center"><ShieldAlert className="mr-2 h-4 w-4" />Ongoing Emergencies</FormLabel>
                    <FormControl><Textarea {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <SubmitButton />
            </form>
          </Form>
        </CardContent>
      </Card>
      
      <div className="space-y-8 lg:col-span-3">
        {pending ? (
            <>
                <ReportSkeleton />
                <MapSkeleton />
            </>
        ) : state.report ? (
          <>
            <ReportDisplay report={state.report} />
            {state.coordinates && state.locationName && <MapDisplay coordinates={state.coordinates} locationName={state.locationName} />}
          </>
        ) : (
          <Card className="flex min-h-[300px] items-center justify-center border-dashed">
            <div className="text-center text-muted-foreground">
              <p className="text-lg font-medium">Your Report Awaits</p>
              <p>The generated report and map will appear here.</p>
            </div>
          </Card>
        )}
      </div>
    </div>
  );
}
