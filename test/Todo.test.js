const { expect } = require("chai");
const { ethers } = require("hardhat");

describe("Todo Contract", function () {
  let todo;
  let owner;

  beforeEach(async function () {
    // Get the contract factory and deploy a new instance before each test
    const Todo = await ethers.getContractFactory("Todo");
    todo = await Todo.deploy();
    await todo.deployed();

    // Get the owner account
    [owner] = await ethers.getSigners();
  });

  describe("Task Creation", function () {
    it("Should create a new task", async function () {
      await todo.createTask("Learn Solidity");
      const tasks = await todo.viewAllTasks();
      
      expect(tasks.length).to.equal(1);
      expect(tasks[0].name).to.equal("Learn Solidity");
      expect(tasks[0].isCompleted).to.equal(false);
    });

    it("Should create multiple tasks", async function () {
      await todo.createTask("Task 1");
      await todo.createTask("Task 2");
      await todo.createTask("Task 3");
      const tasks = await todo.viewAllTasks();
      
      expect(tasks.length).to.equal(3);
    });

    it("Should reject empty task names", async function () {
      await expect(todo.createTask("")).to.be.revertedWith("Task name cannot be empty");
    });
  });

  describe("Mark Task Complete", function () {
    beforeEach(async function () {
      await todo.createTask("Test Task");
    });

    it("Should mark a task as complete", async function () {
      await todo.markTaskComplete(0);
      const tasks = await todo.viewAllTasks();
      
      expect(tasks[0].isCompleted).to.equal(true);
    });

    it("Should fail to mark task complete with invalid index", async function () {
      await expect(todo.markTaskComplete(5)).to.be.revertedWith("Invalid index");
    });

    it("Should fail to mark deleted task as complete", async function () {
      await todo.deleteTask(0);
      await expect(todo.markTaskComplete(0)).to.be.revertedWith("Invalid index");
    });
  });

  describe("Delete Task", function () {
    beforeEach(async function () {
      await todo.createTask("Task to Delete");
    });

    it("Should delete a task", async function () {
      await todo.deleteTask(0);
      const tasks = await todo.viewAllTasks();
      
      expect(tasks.length).to.equal(0);
    });

    it("Should fail to delete non-existent task", async function () {
      await expect(todo.deleteTask(5)).to.be.revertedWith("Invalid index");
    });

    it("Should fail to delete already deleted task", async function () {
      await todo.deleteTask(0);
      await expect(todo.deleteTask(0)).to.be.revertedWith("Invalid index");
    });
  });

  describe("View All Tasks", function () {
    it("Should return empty array initially", async function () {
      const tasks = await todo.viewAllTasks();
      expect(tasks.length).to.equal(0);
    });

    it("Should return only remaining tasks after deletion", async function () {
      await todo.createTask("Task 1");
      await todo.createTask("Task 2");
      await todo.deleteTask(0);
      
      const tasks = await todo.viewAllTasks();
      expect(tasks.length).to.equal(1);
      expect(tasks[0].name).to.equal("Task 2");
      expect(tasks[0].isCompleted).to.equal(false);
    });
  });

  describe("Integration Tests", function () {
    it("Should handle complete workflow", async function () {
      // Create tasks
      await todo.createTask("Buy groceries");
      await todo.createTask("Write tests");
      await todo.createTask("Deploy contract");
      
      // View all
      let tasks = await todo.viewAllTasks();
      expect(tasks.length).to.equal(3);
      
      // Complete a task
      await todo.markTaskComplete(0);
      tasks = await todo.viewAllTasks();
      expect(tasks[0].isCompleted).to.equal(true);
      
      // Delete a task
      await todo.deleteTask(1);
      tasks = await todo.viewAllTasks();
      expect(tasks.length).to.equal(2);
      expect(tasks[1].name).to.equal("Deploy contract");
      expect(tasks[1].isCompleted).to.equal(false);
      
      // View final state
      expect(tasks[0].isCompleted).to.equal(true);
      expect(tasks[1].isCompleted).to.equal(false);
    });
  });
});
