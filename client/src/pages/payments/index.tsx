import { useState } from "react";
import { format } from "date-fns";
import { CheckCircle2, MessageCircle, Clock, AlertCircle, IndianRupee } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { usePayments, useUpdatePayment, useSendPaymentReminder } from "@/hooks/use-payments";

const MONTHS = [
  "January", "February", "March", "April", "May", "June", 
  "July", "August", "September", "October", "November", "December"
];

export default function PaymentsPage() {
  const currentDate = new Date();
  const [selectedMonth, setSelectedMonth] = useState(currentDate.getMonth() + 1);
  const [selectedYear, setSelectedYear] = useState(currentDate.getFullYear());

  const { data: payments, isLoading } = usePayments({ month: selectedMonth, year: selectedYear });
  const updatePayment = useUpdatePayment();
  const sendReminder = useSendPaymentReminder();

  const handleMarkPaid = (id: string) => {
    updatePayment.mutate({
      id,
      data: {
        status: "paid",
        paymentDate: format(new Date(), 'yyyy-MM-dd'),
        paymentMode: "UPI" // Defaulting for quick action, could open a dialog
      }
    });
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid': return "bg-emerald-500/10 text-emerald-600 border-emerald-500/20";
      case 'unpaid': return "bg-amber-500/10 text-amber-600 border-amber-500/20";
      case 'late': return "bg-rose-500/10 text-rose-600 border-rose-500/20";
      default: return "bg-muted text-muted-foreground border-border";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'paid': return <CheckCircle2 className="h-4 w-4 mr-1.5" />;
      case 'unpaid': return <Clock className="h-4 w-4 mr-1.5" />;
      case 'late': return <AlertCircle className="h-4 w-4 mr-1.5" />;
      default: return null;
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Payments</h1>
          <p className="text-muted-foreground mt-1">Track monthly rent collections.</p>
        </div>
        
        <div className="flex gap-2">
          <Select value={selectedMonth.toString()} onValueChange={(v) => setSelectedMonth(parseInt(v))}>
            <SelectTrigger className="w-[140px] bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {MONTHS.map((m, i) => (
                <SelectItem key={i+1} value={(i+1).toString()}>{m}</SelectItem>
              ))}
            </SelectContent>
          </Select>
          <Select value={selectedYear.toString()} onValueChange={(v) => setSelectedYear(parseInt(v))}>
            <SelectTrigger className="w-[100px] bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {[2023, 2024, 2025].map((y) => (
                <SelectItem key={y} value={y.toString()}>{y}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading ? (
        <div className="p-8 text-center text-muted-foreground">Loading payments...</div>
      ) : !payments?.length ? (
        <div className="text-center py-24 bg-card rounded-xl border border-border border-dashed">
          <IndianRupee className="mx-auto h-12 w-12 text-muted-foreground/50" />
          <h3 className="mt-4 text-lg font-semibold">No payments generated</h3>
          <p className="text-muted-foreground mt-2">No payment records found for {MONTHS[selectedMonth-1]} {selectedYear}.</p>
        </div>
      ) : (
        <div className="grid gap-4">
          {payments.map((payment) => (
            <Card key={payment.id} className="border-border/50 hover:shadow-md transition-shadow">
              <CardContent className="p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                
                <div className="flex flex-col sm:flex-row gap-4 sm:gap-8 flex-1">
                  <div className="min-w-[200px]">
                    <h3 className="font-semibold text-foreground text-lg">{payment.tenant?.name || 'Unknown Tenant'}</h3>
                    <div className="text-sm text-muted-foreground mt-0.5">
                      Phone: {payment.tenant?.phone}
                    </div>
                  </div>
                  
                  <div>
                    <div className="text-sm text-muted-foreground">Amount Due</div>
                    <div className="font-semibold text-lg flex items-center">
                      ₹{payment.amount}
                    </div>
                  </div>

                  <div>
                    <div className="text-sm text-muted-foreground mb-1">Status</div>
                    <Badge variant="outline" className={`${getStatusColor(payment.status)} border px-2.5 py-0.5`}>
                      {getStatusIcon(payment.status)}
                      <span className="capitalize font-medium">{payment.status}</span>
                    </Badge>
                  </div>
                </div>

                <div className="flex gap-2 w-full sm:w-auto mt-4 sm:mt-0">
                  {payment.status !== 'paid' && (
                    <>
                      <Button 
                        variant="outline" 
                        className="flex-1 sm:flex-none border-primary/20 text-primary hover:bg-primary/10"
                        onClick={() => sendReminder.mutate(payment.id)}
                        disabled={sendReminder.isPending}
                      >
                        <MessageCircle className="mr-2 h-4 w-4" />
                        Remind
                      </Button>
                      <Button 
                        className="flex-1 sm:flex-none bg-emerald-600 hover:bg-emerald-700"
                        onClick={() => handleMarkPaid(payment.id)}
                        disabled={updatePayment.isPending}
                      >
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Mark Paid
                      </Button>
                    </>
                  )}
                  {payment.status === 'paid' && (
                    <div className="text-sm text-muted-foreground flex items-center bg-muted/50 px-4 py-2 rounded-lg">
                      Paid on {payment.paymentDate ? format(new Date(payment.paymentDate), 'MMM d, yyyy') : 'N/A'} via {payment.paymentMode || 'Unknown'}
                    </div>
                  )}
                </div>

              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
