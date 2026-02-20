import React from 'react';
import { 
  LineChart, 
  Line, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer,
  Legend,
  AreaChart,
  Area
} from 'recharts';
import { 
  TrendingUp, 
  Calendar, 
  Filter, 
  Download,
  ArrowUpRight,
  ArrowDownRight,
  Sparkles
} from 'lucide-react';

const AnalyticsScreen: React.FC = () => {
  const visitData = [
    { name: 'Lun', visits: 400, prev: 300 },
    { name: 'Mar', visits: 300, prev: 400 },
    { name: 'Mie', visits: 600, prev: 500 },
    { name: 'Jue', visits: 800, prev: 700 },
    { name: 'Vie', visits: 1200, prev: 900 },
    { name: 'Sab', visits: 1500, prev: 1300 },
    { name: 'Dom', visits: 1100, prev: 1000 },
  ];

  const campaignData = [
    { name: 'Tapas', reach: 2400, conversion: 400 },
    { name: 'Vinos', reach: 1398, conversion: 210 },
    { name: 'Cenas', reach: 9800, conversion: 1200 },
    { name: 'Brunch', reach: 3908, conversion: 540 },
  ];

  const audienceData = [
    { name: 'Locales', value: 400 },
    { name: 'Turistas', value: 300 },
    { name: 'Empresas', value: 200 },
    { name: 'Estudiantes', value: 100 },
  ];

  const COLORS = ['#EF4444', '#22D3EE', '#4ADE80', '#818CF8'];

  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto w-full space-y-8 animate-in fade-in duration-700">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-white text-3xl md:text-4xl font-black uppercase italic tracking-tighter">Analíticas</h1>
          <p className="text-text-secondary mt-1 font-medium">Rendimiento detallado de tu comercio y campañas.</p>
        </div>
        <div className="flex items-center gap-3">
          <button className="px-4 py-2 bg-surface-dark border border-white/5 rounded-xl text-xs font-bold text-text-secondary hover:text-white flex items-center gap-2 transition-all">
            <Calendar size={14} />
            Últimos 7 días
          </button>
          <button className="px-4 py-2 bg-primary text-white rounded-xl text-xs font-bold uppercase tracking-widest flex items-center gap-2 shadow-lg shadow-primary/20 hover:scale-[1.02] active:scale-95 transition-all">
            <Download size={14} />
            Exportar
          </button>
        </div>
      </div>

      {/* Overview Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {[
          { label: 'Total Visitas', value: '6,452', change: '+18.2%', up: true },
          { label: 'Tasa Conversión', value: '12.4%', change: '+2.1%', up: true },
          { label: 'Gasto Publicidad', value: '$450.00', change: '-5.4%', up: false },
          { label: 'Engagement', value: '8.2k', change: '+12%', up: true },
        ].map((card, i) => (
          <div key={i} className="bg-surface-dark p-6 rounded-[2rem] border border-white/5 shadow-xl">
            <div className="text-xs font-bold text-text-secondary uppercase tracking-widest opacity-60 mb-1">{card.label}</div>
            <div className="flex items-end justify-between">
              <div className="text-3xl font-black text-white tracking-tight">{card.value}</div>
              <div className={`flex items-center gap-1 text-[10px] font-black uppercase ${card.up ? 'text-accent-green' : 'text-primary'}`}>
                {card.up ? <ArrowUpRight size={12} /> : <ArrowDownRight size={12} />}
                {card.change}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Visits Chart */}
        <div className="bg-surface-dark p-8 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6">
          <div className="flex items-center justify-between">
            <h3 className="text-white font-black uppercase italic tracking-tight">Tráfico de Clientes</h3>
            <div className="flex gap-4">
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary" />
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Actual</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-white/10" />
                <span className="text-[10px] font-bold text-text-secondary uppercase tracking-widest">Previo</span>
              </div>
            </div>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={visitData}>
                <defs>
                  <linearGradient id="colorVisits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#EF4444" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#EF4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#94A3B8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  dy={10}
                />
                <YAxis 
                  stroke="#94A3B8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  dx={-10}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '12px' }}
                  itemStyle={{ color: '#F1F5F9', fontSize: '12px', fontWeight: 'bold' }}
                />
                <Area type="monotone" dataKey="visits" stroke="#EF4444" strokeWidth={3} fillOpacity={1} fill="url(#colorVisits)" />
                <Area type="monotone" dataKey="prev" stroke="#ffffff20" strokeWidth={2} fill="transparent" strokeDasharray="5 5" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Campaign Performance */}
        <div className="bg-surface-dark p-8 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6">
          <h3 className="text-white font-black uppercase italic tracking-tight">Rendimiento de Campañas</h3>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={campaignData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#ffffff05" vertical={false} />
                <XAxis 
                  dataKey="name" 
                  stroke="#94A3B8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  dy={10}
                />
                <YAxis 
                  stroke="#94A3B8" 
                  fontSize={10} 
                  tickLine={false} 
                  axisLine={false} 
                  dx={-10}
                />
                <Tooltip 
                  cursor={{ fill: '#ffffff05' }}
                  contentStyle={{ backgroundColor: '#0f172a', border: '1px solid #ffffff10', borderRadius: '12px' }}
                />
                <Bar dataKey="reach" fill="#22D3EE" radius={[4, 4, 0, 0]} barSize={20} />
                <Bar dataKey="conversion" fill="#EF4444" radius={[4, 4, 0, 0]} barSize={20} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Audience Distribution */}
        <div className="bg-surface-dark p-8 rounded-[2.5rem] border border-white/5 shadow-2xl space-y-6">
          <h3 className="text-white font-black uppercase italic tracking-tight">Distribución de Audiencia</h3>
          <div className="flex flex-col md:flex-row items-center gap-8">
            <div className="h-[250px] w-full md:w-1/2">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={audienceData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {audienceData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="w-full md:w-1/2 space-y-4">
              {audienceData.map((item, i) => (
                <div key={i} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[i] }} />
                    <span className="text-xs font-bold text-white uppercase tracking-widest">{item.name}</span>
                  </div>
                  <span className="text-xs font-black text-text-secondary">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* AI Insights Card */}
        <div className="bg-gradient-to-br from-accent-cyan/20 to-accent-purple/20 p-8 rounded-[2.5rem] border border-white/10 flex flex-col justify-center space-y-6 relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:rotate-12 transition-transform duration-700">
            <TrendingUp size={120} />
          </div>
          <div className="space-y-2 relative z-10">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-accent-cyan text-background-dark rounded-full text-[10px] font-black uppercase tracking-widest">
              <Sparkles size={12} />
              Insight de Pipo
            </div>
            <h3 className="text-white font-black text-2xl uppercase italic tracking-tighter">Optimización de Viernes</h3>
            <p className="text-sm text-text-secondary font-medium leading-relaxed">
              Tus campañas de "Viernes de Tapas" tienen un 40% más de conversión que la media. Pipo sugiere aumentar el presupuesto en un 15% para el próximo fin de semana.
            </p>
          </div>
          <button className="w-fit px-8 py-3 bg-white text-background-dark font-black uppercase tracking-widest text-xs rounded-xl shadow-xl hover:scale-[1.05] active:scale-95 transition-all relative z-10">
            Aplicar Estrategia
          </button>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsScreen;
