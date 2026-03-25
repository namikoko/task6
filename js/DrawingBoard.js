class DrawingBoard {
  /* Constructor */
  constructor(canvas, context,drawingBoardId) {
    this.canvas = canvas;
    this.context = context;
    this.objectsOnCanvas = [];
    let self = this;
    this.drawingBoardId = drawingBoardId;
    this.mouseOffsetX = 0;
    this.mouseOffsetY = 0;

    //each element has a mouse clicked and a mouse over
    this.canvas.addEventListener("click", function (e) {
      self.clickCanvas(e);
    });

    this.canvas.addEventListener("mousemove", function (e) {
      self.overCanvas(e);
    });

    // Right-click to remove circles on Board A
    this.canvas.addEventListener("contextmenu", function (e) {
      e.preventDefault();
      self.rightClickCanvas(e);
    });
  }

  overCanvas(e) {
    this.canvasBoundingRegion = this.canvas.getBoundingClientRect();
    this.mouseOffsetX = parseInt(e.clientX - this.canvasBoundingRegion.x);
    this.mouseOffsetY = parseInt(e.clientY - this.canvasBoundingRegion.y);

    // Pass mouse coords to all circle objects on Board A
    if(this.drawingBoardId ==="partA"){
      for(let i = 0; i < this.objectsOnCanvas.length; i++){
        this.objectsOnCanvas[i].mouseX = this.mouseOffsetX;
        this.objectsOnCanvas[i].mouseY = this.mouseOffsetY;
      }
    }

    // Pass mouse coords to VideoObj on Board D -> rect follows mouse
    if(this.drawingBoardId ==="partD"){
      for(let i = 0; i < this.objectsOnCanvas.length; i++){
        if(this.objectsOnCanvas[i] instanceof VideoObj){
          this.objectsOnCanvas[i].updatePositionRect(this.mouseOffsetX, this.mouseOffsetY);
        }
      }
    }
  }

  clickCanvas(e) {
    this.canvasBoundingRegion = this.canvas.getBoundingClientRect();
    this.mouseOffsetX = parseInt(e.clientX - this.canvasBoundingRegion.x);
    this.mouseOffsetY = parseInt(e.clientY - this.canvasBoundingRegion.y);
     
    // TASK 1: Add new circle objects on click on Board A
    if(this.drawingBoardId ==="partA"){
      let randomRadius = 10 + Math.random() * 25;
      let randomColor = `hsl(${Math.random()*360}, 80%, 60%)`;
      let randomStroke = `hsl(${Math.random()*360}, 90%, 75%)`;
      let newCircle = new CircularObj(
        this.mouseOffsetX, 
        this.mouseOffsetY, 
        randomRadius, 
        randomColor, 
        randomStroke, 
        this.context
      );
      this.addObj(newCircle);
      console.log("Added circle! Total:", this.objectsOnCanvas.length);
    }

    // TASK 4: Change rectangle color on click on Board D
    if(this.drawingBoardId ==="partD"){
      let randomCol = `hsl(${Math.random()*360}, 80%, 55%)`;
      for(let i = 0; i < this.objectsOnCanvas.length; i++){
        if(this.objectsOnCanvas[i] instanceof VideoObj){
          this.objectsOnCanvas[i].changeColor(randomCol);
        }
      }
    }
  }

  // Right click handler: remove circles on Board A
  rightClickCanvas(e) {
    this.canvasBoundingRegion = this.canvas.getBoundingClientRect();
    this.mouseOffsetX = parseInt(e.clientX - this.canvasBoundingRegion.x);
    this.mouseOffsetY = parseInt(e.clientY - this.canvasBoundingRegion.y);

    if(this.drawingBoardId ==="partA"){
      // Remove the circle closest to the right-click position (if any beyond the first)
      if(this.objectsOnCanvas.length > 1){
        let closestIndex = -1;
        let closestDist = Infinity;
        for(let i = 0; i < this.objectsOnCanvas.length; i++){
          let dx = this.objectsOnCanvas[i].x - this.mouseOffsetX;
          let dy = this.objectsOnCanvas[i].y - this.mouseOffsetY;
          let dist = Math.sqrt(dx*dx + dy*dy);
          if(dist < closestDist){
            closestDist = dist;
            closestIndex = i;
          }
        }
        if(closestIndex >= 0){
          this.objectsOnCanvas.splice(closestIndex, 1);
          console.log("Removed circle! Total:", this.objectsOnCanvas.length);
        }
      }
    }
  }

  /* method to add obj to canvas */
  addObj(objToAdd) {
    this.objectsOnCanvas.push(objToAdd);
  }

  /* method to remove obj from canvas */
  removeObj(index) {
    if(index >= 0 && index < this.objectsOnCanvas.length){
      this.objectsOnCanvas.splice(index, 1);
    }
  }

  /* method to add display objects on canvas */
  display() {
    for (let i = 0; i < this.objectsOnCanvas.length; i++) {
      this.objectsOnCanvas[i].display();
    }
  }

  /* method to add animate objects on canvas */
  animate() {
    this.context.clearRect(0,0,this.canvas.width,this.canvas.height);

    // Draw a subtle gradient background for visual flair
    let grad = this.context.createRadialGradient(200, 150, 10, 200, 150, 300);
    if(this.drawingBoardId === "partA"){
      grad.addColorStop(0, "rgba(30, 10, 40, 1)");
      grad.addColorStop(1, "rgba(5, 5, 15, 1)");
    } else if(this.drawingBoardId === "partB"){
      grad.addColorStop(0, "rgba(40, 10, 10, 1)");
      grad.addColorStop(1, "rgba(5, 5, 15, 1)");
    } else {
      grad.addColorStop(0, "rgba(10, 10, 40, 1)");
      grad.addColorStop(1, "rgba(5, 5, 15, 1)");
    }
    this.context.fillStyle = grad;
    this.context.fillRect(0, 0, this.canvas.width, this.canvas.height);

    // Draw mic level indicator bar on Boards B and C
    if(this.drawingBoardId === "partB" || this.drawingBoardId === "partC"){
      if(this.objectsOnCanvas.length > 0 && this.objectsOnCanvas[0].micLevel !== undefined){
        let mic = this.objectsOnCanvas[0].micLevel;
        let barHeight = mic * 280;
        let micGrad = this.context.createLinearGradient(0, 300, 0, 300 - barHeight);
        micGrad.addColorStop(0, "rgba(0, 255, 100, 0.6)");
        micGrad.addColorStop(0.5, "rgba(255, 255, 0, 0.4)");
        micGrad.addColorStop(1, "rgba(255, 50, 50, 0.5)");
        this.context.fillStyle = micGrad;
        this.context.fillRect(380, 300 - barHeight, 15, barHeight);
        // Label
        this.context.fillStyle = "rgba(255,255,255,0.7)";
        this.context.font = "9px sans-serif";
        this.context.fillText("MIC", 381, 296 - barHeight);
      }
    }

    for (let i = 0; i < this.objectsOnCanvas.length; i++) {
     this.objectsOnCanvas[i].update();
     this.objectsOnCanvas[i].display();
    }

    // Draw particle count on Board A
    if(this.drawingBoardId === "partA"){
      this.context.fillStyle = "rgba(255,255,255,0.5)";
      this.context.font = "11px sans-serif";
      this.context.fillText("circles: " + this.objectsOnCanvas.length, 10, 15);
    }
  }

  run(videoElement){
    for (let i = 0; i < this.objectsOnCanvas.length; i++) {
      this.objectsOnCanvas[i].update(videoElement);
      this.objectsOnCanvas[i].display();
    }

  }
}
