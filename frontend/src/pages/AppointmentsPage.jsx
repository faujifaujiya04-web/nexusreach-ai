import React, { useState, useEffect } from "react";
import { Calendar, Clock, RefreshCw, Mail, FileText } from "lucide-react";
import { appointmentsAPI } from "../services/api";

export default function AppointmentsPage() {
  const [appointments, setAppointments] = useState([]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    fetchAppointments();
  }, []);

  const fetchAppointments = async () => {
    setIsLoading(true);
    try {
      const data = await appointmentsAPI.list();
      setAppointments(data);
    } catch (err) {
      console.error("Failed fetching appointments:", err);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <p className="text-xs text-gray-400 font-light">
            Scheduled calendar bookings parsed automatically from customer queries.
          </p>
        </div>
        <button
          onClick={fetchAppointments}
          className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:text-white transition active:scale-95 cursor-pointer"
        >
          <RefreshCw size={14} className={isLoading ? "animate-spin" : ""} />
        </button>
      </div>

      {/* Grid List */}
      <div className="max-w-4xl mx-auto space-y-4">
        {appointments.length === 0 ? (
          <div className="glass-card p-12 rounded-2xl text-center text-xs text-gray-500 italic">
            No upcoming appointments scheduled yet.
          </div>
        ) : (
          appointments.map(appt => (
            <div key={appt.id} className="glass-card p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between border border-white/5 gap-4">
              
              <div className="flex items-center space-x-4">
                <div className="h-10 w-10 rounded-xl bg-purple-600/10 border border-purple-500/20 flex items-center justify-center text-purple-400 shrink-0">
                  <Calendar size={20} />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white leading-tight">{appt.customer_name}</h4>
                  <div className="flex items-center space-x-1.5 text-[10px] text-gray-500 mt-1 font-light">
                    <Mail size={10} />
                    <span>{appt.customer_email}</span>
                  </div>
                </div>
              </div>

              {/* Time block */}
              <div className="flex items-center space-x-2 bg-white/2 border border-white/5 px-3 py-1.5 rounded-lg text-xs">
                <Clock size={12} className="text-cyan-400" />
                <span className="text-white font-bold">
                  {new Date(appt.appointment_time).toLocaleString([], { dateStyle: 'medium', timeStyle: 'short' })}
                </span>
              </div>

              {/* parsed notes */}
              <div className="flex items-start space-x-1.5 max-w-sm text-xs font-light text-gray-400">
                <FileText size={12} className="text-gray-600 shrink-0 mt-0.5" />
                <p className="leading-snug">{appt.notes || "No additional session details provided."}</p>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
}
