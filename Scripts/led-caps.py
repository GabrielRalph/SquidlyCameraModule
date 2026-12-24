from math import exp
import numpy as np
import matplotlib.pyplot as plt

V_s = 5 # V    
V_f = 3.2 # V
R_l = 1.8 + .03 # Ω
R_c = 13 # Ω
fps = 120 # Hz
# t_e = 500e-6 # s
# C = 4 * 220e-6 # F

def i_flash(V_s, V_f, R_l, R_c, C, t_e, fps):
    D = fps * t_e    

    τ_on  = C * R_c * R_l / (R_c + R_l)      
    a = exp(-t_e / τ_on)
    τ_off = C * R_c                          
    b = exp(-(1/fps - t_e) / τ_off)

    I_flash = (V_s - V_f)/(R_c + R_l) * ( 1 + (R_c/R_l) * (τ_on/t_e) * (1 - a) * (1 - b) /(1 - a * b) )
    return I_flash

t_e_range = np.array([200, 300, 400]) * 1e-6


C_range = np.linspace(100e-6, 1100e-6, 30)
I_flashes = [
    [i_flash(V_s, V_f, R_l, R_c, C, t_e, fps) for C in C_range]
    for t_e in t_e_range
]

for t_e, ifl in zip(t_e_range, I_flashes):
    plt.plot(C_range * 1e6, ifl, label=f'{t_e * 1e6:.0f} µs flash')
plt.legend()
plt.xlabel('Capacitance per LED (µF)')
plt.ylabel('Average LED current during flash (A)')
plt.title(f'Flash Current (FPS = {fps}Hz)')
plt.grid(True)
plt.show()