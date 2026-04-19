const knx = require('knx');
const os = require('os');

// --- เปลี่ยนกลับมาใช้ localhost ตามที่ ETS6 แจ้งในหน้า Interface Check ---
const TARGET_IP = '127.0.0.1'; 

console.log(`🚀 กำลังเชื่อมต่อเข้าสู่ KNX Virtual ที่ ${TARGET_IP}...`);

// Hijack ให้เห็นแค่ Loopback เพื่อหลบ Tailscale
const originalInterfaces = os.networkInterfaces;
os.networkInterfaces = () => ({
  'lo': [{ address: '127.0.0.1', family: 'IPv4', internal: true }]
});

const connection = new knx.Connection({
  ipAddr: TARGET_IP,
  ipPort: 3671,
  forceTunneling: true,
  
  // แนะนำให้ใส่ physAddr เป็นเลขว่างๆ เช่น 1.1.200 เพื่อไม่ให้ชนกับ D4 (1.1.1) หรือ D7 (1.1.2)
  physAddr: '1.1.200', 

  handlers: {
    connected: () => {
      console.log('✅✅✅ SUCCESS! เชื่อมต่อสำเร็จแล้ว!');
      
      // หน่วงเวลานิดนึงก่อนส่ง เพื่อความเสถียร
      setTimeout(() => {
        console.log('💡 กำลังส่งคำสั่งเปิดไฟไปที่ Group Address 1/1/1...');
        connection.write('1/1/1', 1, 'DPT1');
      }, 1000);
    },
    error: (err) => {
      console.error('❌ Error:', err);
    }
  }
});

os.networkInterfaces = originalInterfaces;