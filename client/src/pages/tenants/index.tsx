import { useState } from "react";
import { Plus, Search, MapPin, Building } from "lucide-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { format } from "date-fns";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { useTenants, useCreateTenant } from "@/hooks/use-tenants";
import { usePgs } from "@/hooks/use-pgs";
import { useRoomTypes } from "@/hooks/use-room-types";
import { insertTenantSchema } from "@shared/schema";

const formSchema = insertTenantSchema.extend({
  rentAmount: z.coerce.number().min(1, "Rent is required"),
  dueDay: z.coerce.number().min(1).max(31),
  securityDeposit: z.coerce.number(),
  joiningDate: z.coerce.date(),
});

export default function TenantsPage() {
  const { data: tenants, isLoading: isTenantsLoading } = useTenants();
  const { data: pgs } = usePgs();
  const createTenant = useCreateTenant();
  
  const [searchTerm, setSearchTerm] = useState("");
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [selectedPgId, setSelectedPgId] = useState<string>("");
  
  const { data: roomTypes } = useRoomTypes(selectedPgId);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      phone: "",
      pgId: "",
      roomTypeId: "",
      status: "active",
      rentAmount: 0,
      dueDay: 5,
      securityDeposit: 0,
      joiningDate: new Date(),
    },
  });

  const onSubmit = (data: z.infer<typeof formSchema>) => {
    // Format date properly for submission
    const formattedData = {
      ...data,
      joiningDate: format(data.joiningDate, 'yyyy-MM-dd')
    };
    
    createTenant.mutate(formattedData as any, {
      onSuccess: () => {
        setIsDialogOpen(false);
        form.reset();
      }
    });
  };

  const filteredTenants = tenants?.filter(t => 
    t.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    t.phone.includes(searchTerm)
  );

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Tenants</h1>
          <p className="text-muted-foreground mt-1">Manage tenant details and onboarding.</p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-primary hover:bg-primary/90">
              <Plus className="mr-2 h-4 w-4" /> Add Tenant
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>Add New Tenant</DialogTitle>
            </DialogHeader>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Full Name</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="phone"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl><Input type="tel" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="pgId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Select Property</FormLabel>
                      <Select onValueChange={(val) => {
                        field.onChange(val);
                        setSelectedPgId(val);
                        form.setValue('roomTypeId', ''); // reset room type
                      }} value={field.value}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select PG" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {pgs?.map(pg => <SelectItem key={pg.id} value={pg.id}>{pg.name}</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="roomTypeId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Room Configuration</FormLabel>
                      <Select onValueChange={(val) => {
                        field.onChange(val);
                        // Auto-fill rent based on selection
                        const selectedRoom = roomTypes?.find(r => r.id === val);
                        if (selectedRoom && (selectedRoom.rentOptions as any)?.monthly) {
                          form.setValue('rentAmount', (selectedRoom.rentOptions as any).monthly);
                        }
                      }} value={field.value} disabled={!selectedPgId || !roomTypes?.length}>
                        <FormControl><SelectTrigger><SelectValue placeholder="Select Room" /></SelectTrigger></FormControl>
                        <SelectContent>
                          {roomTypes?.map(rt => <SelectItem key={rt.id} value={rt.id}>{rt.type} ({rt.capacity} Sharing)</SelectItem>)}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="rentAmount"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Monthly Rent (₹)</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="securityDeposit"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Security Deposit (₹)</FormLabel>
                        <FormControl><Input type="number" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <FormField
                    control={form.control}
                    name="joiningDate"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Joining Date</FormLabel>
                        <FormControl>
                          <Input 
                            type="date" 
                            value={field.value instanceof Date ? format(field.value, 'yyyy-MM-dd') : field.value} 
                            onChange={(e) => field.onChange(new Date(e.target.value))} 
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="dueDay"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Rent Due Day (1-31)</FormLabel>
                        <FormControl><Input type="number" min="1" max="31" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="flex justify-end pt-4">
                  <Button type="submit" disabled={createTenant.isPending}>
                    {createTenant.isPending ? "Adding..." : "Add Tenant"}
                  </Button>
                </div>
              </form>
            </Form>
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card border border-border shadow-sm rounded-xl overflow-hidden">
        <div className="p-4 border-b border-border bg-muted/20">
          <div className="relative max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search tenants by name or phone..." 
              className="pl-9 bg-background"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
        </div>
        
        {isTenantsLoading ? (
          <div className="p-8 text-center text-muted-foreground">Loading tenants...</div>
        ) : !filteredTenants?.length ? (
          <div className="p-12 text-center">
            <p className="text-muted-foreground">No tenants found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <Table>
              <TableHeader className="bg-muted/50">
                <TableRow>
                  <TableHead>Tenant Details</TableHead>
                  <TableHead>Property & Room</TableHead>
                  <TableHead>Rent Info</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredTenants.map((tenant) => (
                  <TableRow key={tenant.id} className="hover:bg-muted/30">
                    <TableCell>
                      <div className="font-medium text-foreground">{tenant.name}</div>
                      <div className="text-sm text-muted-foreground">{tenant.phone}</div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-1.5 text-sm font-medium">
                        <Building className="h-3.5 w-3.5 text-primary" /> {tenant.pg?.name || 'Unknown'}
                      </div>
                      <div className="text-sm text-muted-foreground mt-0.5">
                        {tenant.roomType?.type} ({tenant.roomType?.capacity} Sharing)
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="font-medium text-foreground">₹{tenant.rentAmount}/mo</div>
                      <div className="text-xs text-muted-foreground mt-0.5">Due: {tenant.dueDay}th of month</div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={tenant.status === 'active' ? 'default' : 'secondary'} className={tenant.status === 'active' ? "bg-emerald-500/10 text-emerald-600 hover:bg-emerald-500/20 shadow-none border-0" : ""}>
                        {tenant.status.toUpperCase()}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </div>
        )}
      </div>
    </div>
  );
}
