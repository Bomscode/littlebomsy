let {Server} = require("socket.io")
const express = require('express');
const fs = require('fs');
let http = require("http")
let app = express()
let server = http.createServer(app);
let io = new Server(server)
app.use(express.static('public'));

let onlineUsers = [];
io.on("connection", (socket) => {
    onlineUsers.push([socket.id,`rgb(${Math.floor(Math.random() * 255)},${Math.floor(Math.random() * 255)},${Math.floor(Math.random() * 255)})`])
    console.log(onlineUsers)
    io.emit('hi', onlineUsers);
    socket.on('disconnect', (reason) => {
      for(let i = 0;i < onlineUsers.length;i++){
        if(onlineUsers[i][0] == socket.id){
         onlineUsers.splice(i,1) 
        }
      }
        io.emit('hi',Array.from(onlineUsers))
    });
    socket.on("unlock",(pass)=>{
      if(pass == process.env.PASS){
         fs.readFile('secret.html','utf8',(err, data)=> {
          if (err) {
            console.error('Error reading HTML file:', err);
          }
            socket.emit("unlocked",{content: data});
         })
      }else{
        socket.emit("locked");
      }
    })
    socket.on('nomouse', () => {
         io.emit("nom",{user : socket.id})
    });
    socket.on('gotmouse', () => {
         io.emit("gom",{user : socket.id})
    });
    socket.on('changemouse', (ob) => {
         io.emit("mousepos",{user : socket.id, X : ob.X, Y : ob.Y})
    });
});



server.listen(3000)